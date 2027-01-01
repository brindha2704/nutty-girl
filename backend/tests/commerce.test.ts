import { describe, it, expect } from 'vitest';

describe('Nutty Girl Commerce & Currency Calculations', () => {
  it('correctly calculates variant subtotal in paise without floating point error', () => {
    const almondPriceCents = 45000n; // ₹450.00
    const quantity = 3;
    const expectedSubtotal = 135000n; // ₹1,350.00

    const subtotal = almondPriceCents * BigInt(quantity);
    expect(subtotal).toBe(expectedSubtotal);
  });

  it('correctly calculates free shipping threshold (₹999 / 99,900 paise)', () => {
    const calculateShipping = (subtotalCents: bigint): bigint => {
      return subtotalCents >= 99900n ? 0n : 7000n; // ₹70 standard shipping
    };

    // Below threshold: ₹450 = 45,000 paise -> Should charge ₹70 (7,000 paise)
    expect(calculateShipping(45000n)).toBe(7000n);

    // Exactly at threshold: ₹999 = 99,900 paise -> Should be free (0 paise)
    expect(calculateShipping(99900n)).toBe(0n);

    // Above threshold: ₹1,500 = 150,000 paise -> Should be free (0 paise)
    expect(calculateShipping(150000n)).toBe(0n);
  });

  it('correctly formats paise into display rupees string', () => {
    const formatRupees = (paise: bigint): string => {
      const rupees = Number(paise) / 100;
      return `₹${rupees.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    expect(formatRupees(45000n)).toBe('₹450.00');
    expect(formatRupees(198000n)).toBe('₹1,980.00');
    expect(formatRupees(7000n)).toBe('₹70.00');
  });

  it('accurately verifies stock reservation logic', () => {
    const inventoryBatches = [
      { id: 1, batch: 'B1', availableQty: 5, reservedQty: 0 },
      { id: 2, batch: 'B2', availableQty: 10, reservedQty: 0 },
    ];

    const requestedQty = 8;
    const totalAvailable = inventoryBatches.reduce((sum, b) => sum + b.availableQty, 0);

    expect(totalAvailable).toBeGreaterThanOrEqual(requestedQty);

    let remainingToReserve = requestedQty;
    for (const b of inventoryBatches) {
      if (remainingToReserve <= 0) break;
      const reservable = Math.min(b.availableQty, remainingToReserve);
      b.availableQty -= reservable;
      b.reservedQty += reservable;
      remainingToReserve -= reservable;
    }

    expect(remainingToReserve).toBe(0);
    expect(inventoryBatches[0].availableQty).toBe(0);
    expect(inventoryBatches[0].reservedQty).toBe(5);
    expect(inventoryBatches[1].availableQty).toBe(7);
    expect(inventoryBatches[1].reservedQty).toBe(3);
  });
});
