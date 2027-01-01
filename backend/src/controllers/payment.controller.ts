import { Request, Response } from 'express';
import crypto from 'node:crypto';
import Razorpay from 'razorpay';
import prisma from '../config/prisma';

const getRazorpayInstance = () => {
  const key_id = process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder';
  const key_secret = process.env.RAZORPAY_KEY_SECRET || 'placeholder_secret';
  return new Razorpay({ key_id, key_secret });
};

export const createRazorpayOrder = async (req: Request, res: Response): Promise<void> => {
  try {
    const { orderId } = req.body;

    const order = await prisma.order.findUnique({
      where: { id: BigInt(orderId) },
    });

    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    if (order.status !== 'PENDING') {
      res.status(400).json({ error: `Cannot pay for order with status ${order.status}` });
      return;
    }

    const razorpay = getRazorpayInstance();
    const options = {
      amount: Number(order.totalCents), // Amount in paise
      currency: 'INR',
      receipt: order.orderNumber,
      notes: {
        orderId: order.id.toString(),
        orderNumber: order.orderNumber,
      },
    };

    const rzpOrder = await razorpay.orders.create(options);

    // Save initial payment record
    await prisma.payment.create({
      data: {
        orderId: order.id,
        provider: 'RAZORPAY',
        providerRef: rzpOrder.id,
        kind: 'CHARGE',
        status: 'CREATED',
        amountCents: order.totalCents,
        currency: 'INR',
        idempotencyKey: `RZP_INIT_${rzpOrder.id}`,
        metadata: {
          razorpay_order_id: rzpOrder.id,
          receipt: rzpOrder.receipt,
        },
      },
    });

    res.json({
      success: true,
      data: {
        razorpayOrderId: rzpOrder.id,
        amountCents: order.totalCents.toString(),
        currency: 'INR',
        keyId: process.env.RAZORPAY_KEY_ID || '',
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Razorpay order creation failed' });
  }
};

export const handleRazorpayWebhook = async (req: Request, res: Response): Promise<void> => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const signature = req.headers['x-razorpay-signature'] as string;

    if (webhookSecret && signature) {
      const shasum = crypto.createHmac('sha256', webhookSecret);
      shasum.update(JSON.stringify(req.body));
      const digest = shasum.digest('hex');

      if (digest !== signature) {
        res.status(400).json({ error: 'Invalid webhook signature' });
        return;
      }
    }

    const event = req.body.event;
    const paymentEntity = req.body.payload?.payment?.entity;

    if (event === 'payment.captured' && paymentEntity) {
      const rzpOrderId = paymentEntity.order_id;
      const paymentId = paymentEntity.id;
      const method = paymentEntity.method;

      // Find the payment record
      const paymentRecord = await prisma.payment.findFirst({
        where: { providerRef: rzpOrderId },
        include: {
          order: {
            include: {
              items: {
                include: {
                  variant: {
                    include: { inventory: true },
                  },
                },
              },
            },
          },
        },
      });

      if (paymentRecord && paymentRecord.order) {
        await prisma.$transaction(async (tx: any) => {
          // Update Payment
          await tx.payment.update({
            where: { id: paymentRecord.id },
            data: {
              status: 'CAPTURED',
              method,
              metadata: {
                paymentId,
                email: paymentEntity.email,
                contact: paymentEntity.contact,
                bank: paymentEntity.bank,
                wallet: paymentEntity.wallet,
                vpa: paymentEntity.vpa,
              },
            },
          });

          // Confirm Order
          await tx.order.update({
            where: { id: paymentRecord.orderId },
            data: {
              status: 'CONFIRMED',
            },
          });

          // Deduct from reserved inventory permanently
          for (const item of paymentRecord.order.items) {
            let qtyToDeduct = item.quantity;
            for (const inv of item.variant.inventory) {
              if (qtyToDeduct <= 0) break;
              const deduct = Math.min(inv.reservedQty, qtyToDeduct);
              if (deduct > 0) {
                await tx.inventory.update({
                  where: { id: inv.id },
                  data: {
                    reservedQty: inv.reservedQty - deduct,
                  },
                });
                qtyToDeduct -= deduct;
              }
            }
          }
        });
      }
    }

    res.json({ status: 'ok' });
  } catch (error: any) {
    console.error('Webhook error:', error);
    res.status(500).json({ error: error.message || 'Webhook processing failed' });
  }
};
