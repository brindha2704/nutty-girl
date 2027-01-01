import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Nutty Girl database with 10 products in Indian Rupees (INR)...');

  // 1. Create / Upsert Core Categories
  const nutsCategory = await prisma.category.upsert({
    where: { slug: 'nuts' },
    update: {},
    create: {
      name: 'Artisanal Nuts',
      slug: 'nuts',
      description: 'Single-origin, slow-roasted, and raw unsalted premier tree nuts.',
      imageUrl: 'assets/prod-almonds.jpg',
      isActive: true,
    },
  });

  const seedsCategory = await prisma.category.upsert({
    where: { slug: 'seeds' },
    update: {},
    create: {
      name: 'Super Seeds',
      slug: 'seeds',
      description: 'Raw, nutrient-dense super seeds rich in Omega-3 and minerals.',
      imageUrl: 'assets/prod-chia-seeds.jpg',
      isActive: true,
    },
  });

  const dryFruitsCategory = await prisma.category.upsert({
    where: { slug: 'dryfruits' },
    update: {},
    create: {
      name: 'Sun-Dried Fruits',
      slug: 'dryfruits',
      description: 'Zero added sugar, sun-ripened and succulent dried fruits.',
      imageUrl: 'assets/prod-medjool-dates.jpg',
      isActive: true,
    },
  });

  // 2. Full 10 Products with INR Pricing and All 29 Variants
  const productsData = [
    {
      categoryId: nutsCategory.id,
      title: 'Almond Reserve',
      slug: 'california-almonds',
      shortDescription: 'Crisp California nonpareil almonds rich in Vitamin E and plant protein.',
      description: 'Sourced from the pristine valleys of California. Our nonpareil almonds are hand-graded, naturally sweet, and packed with 21g plant protein and 12g fiber.',
      brand: 'Nutty Girl',
      foodType: 'Vegetarian',
      isOrganic: true,
      imageUrl: 'assets/prod-almonds.jpg',
      variants: [
        { sku: 'NG-ALM-250G', packLabel: '250g Pouch', packSizeGrams: 250, priceInr: 450, mrpInr: 520, priceCents: 45000n, mrpCents: 52000n, stock: 120 },
        { sku: 'NG-ALM-500G', packLabel: '500g Jar', packSizeGrams: 500, priceInr: 850, mrpInr: 980, priceCents: 85000n, mrpCents: 98000n, stock: 85 },
        { sku: 'NG-ALM-1KG', packLabel: '1kg Family Pack', packSizeGrams: 1000, priceInr: 1550, mrpInr: 1800, priceCents: 155000n, mrpCents: 180000n, stock: 40 },
      ],
    },
    {
      categoryId: nutsCategory.id,
      title: 'Royal Cashews',
      slug: 'jumbo-cashews',
      shortDescription: 'Creamy whole king-size W180 cashews gently roasted without oil.',
      description: 'Known as the King of Cashews. Giant W180 grade cashews slow-roasted to golden perfection without oil, packed with magnesium and healthy fats.',
      brand: 'Nutty Girl',
      foodType: 'Vegetarian',
      isOrganic: false,
      imageUrl: 'assets/prod-cashews.jpg',
      variants: [
        { sku: 'NG-CSH-250G', packLabel: '250g Pouch', packSizeGrams: 250, priceInr: 550, mrpInr: 650, priceCents: 55000n, mrpCents: 65000n, stock: 100 },
        { sku: 'NG-CSH-500G', packLabel: '500g Jar', packSizeGrams: 500, priceInr: 1050, mrpInr: 1250, priceCents: 105000n, mrpCents: 125000n, stock: 70 },
        { sku: 'NG-CSH-1KG', packLabel: '1kg Family Pack', packSizeGrams: 1000, priceInr: 1950, mrpInr: 2300, priceCents: 195000n, mrpCents: 230000n, stock: 35 },
      ],
    },
    {
      categoryId: nutsCategory.id,
      title: 'Walnut Halves',
      slug: 'kashmiri-walnuts',
      shortDescription: 'Buttery snow-white & amber walnut halves packed with Omega-3.',
      description: 'High-altitude Kashmiri orchard harvest. Naturally sweet, buttery halves loaded with 9g plant Omega-3 ALA and 15g protein per serving.',
      brand: 'Nutty Girl',
      foodType: 'Vegetarian',
      isOrganic: true,
      imageUrl: 'assets/prod-walnuts.jpg',
      variants: [
        { sku: 'NG-WAL-250G', packLabel: '250g Pouch', packSizeGrams: 250, priceInr: 580, mrpInr: 690, priceCents: 58000n, mrpCents: 69000n, stock: 90 },
        { sku: 'NG-WAL-500G', packLabel: '500g Jar', packSizeGrams: 500, priceInr: 1100, mrpInr: 1300, priceCents: 110000n, mrpCents: 130000n, stock: 60 },
        { sku: 'NG-WAL-1KG', packLabel: '1kg Family Pack', packSizeGrams: 1000, priceInr: 2050, mrpInr: 2450, priceCents: 205000n, mrpCents: 245000n, stock: 25 },
      ],
    },
    {
      categoryId: nutsCategory.id,
      title: 'Green Pistachios',
      slug: 'green-pistachios',
      shortDescription: 'Naturally open emerald pistachios kissed with Himalayan sea salt.',
      description: 'Sun-ripened, naturally opened emerald green pistachios lightly roasted and dusted with pure mineral-rich Himalayan pink salt.',
      brand: 'Nutty Girl',
      foodType: 'Vegetarian',
      isOrganic: false,
      imageUrl: 'assets/prod-pistachios.jpg',
      variants: [
        { sku: 'NG-PIS-250G', packLabel: '250g Pouch', packSizeGrams: 250, priceInr: 620, mrpInr: 750, priceCents: 62000n, mrpCents: 75000n, stock: 110 },
        { sku: 'NG-PIS-500G', packLabel: '500g Jar', packSizeGrams: 500, priceInr: 1180, mrpInr: 1450, priceCents: 118000n, mrpCents: 145000n, stock: 65 },
        { sku: 'NG-PIS-1KG', packLabel: '1kg Family Pack', packSizeGrams: 1000, priceInr: 2200, mrpInr: 2700, priceCents: 220000n, mrpCents: 270000n, stock: 30 },
      ],
    },
    {
      categoryId: seedsCategory.id,
      title: 'Pumpkin Pepitas',
      slug: 'pumpkin-seeds',
      shortDescription: 'Vibrant green AAA pepitas paired with raw hulled sunflower seeds.',
      description: 'Vibrant dark green AAA pumpkin pepitas with crisp sunflower seeds. Rich in elemental zinc, magnesium, and 30g plant protein.',
      brand: 'Nutty Girl',
      foodType: 'Vegetarian',
      isOrganic: true,
      imageUrl: 'assets/prod-pumpkin-seeds.jpg',
      variants: [
        { sku: 'NG-PUM-250G', packLabel: '250g Pouch', packSizeGrams: 250, priceInr: 350, mrpInr: 420, priceCents: 35000n, mrpCents: 42000n, stock: 150 },
        { sku: 'NG-PUM-500G', packLabel: '500g Jar', packSizeGrams: 500, priceInr: 650, mrpInr: 790, priceCents: 65000n, mrpCents: 79000n, stock: 100 },
        { sku: 'NG-PUM-1KG', packLabel: '1kg Family Pack', packSizeGrams: 1000, priceInr: 1200, mrpInr: 1450, priceCents: 120000n, mrpCents: 145000n, stock: 45 },
      ],
    },
    {
      categoryId: seedsCategory.id,
      title: 'Chia & Flax Blend',
      slug: 'chia-flax-seeds',
      shortDescription: 'Raw black chia seeds & golden flax duo for oats and smoothies.',
      description: 'Certified organic black chia seeds and nutty golden flaxseeds. Delivers 34g dietary fiber and optimal soluble fiber for digestive health.',
      brand: 'Nutty Girl',
      foodType: 'Vegetarian',
      isOrganic: true,
      imageUrl: 'assets/prod-chia-seeds.jpg',
      variants: [
        { sku: 'NG-CHI-250G', packLabel: '250g Pouch', packSizeGrams: 250, priceInr: 320, mrpInr: 390, priceCents: 32000n, mrpCents: 39000n, stock: 140 },
        { sku: 'NG-CHI-500G', packLabel: '500g Jar', packSizeGrams: 500, priceInr: 590, mrpInr: 690, priceCents: 59000n, mrpCents: 69000n, stock: 90 },
        { sku: 'NG-CHI-1KG', packLabel: '1kg Family Pack', packSizeGrams: 1000, priceInr: 1080, mrpInr: 1290, priceCents: 108000n, mrpCents: 129000n, stock: 40 },
      ],
    },
    {
      categoryId: dryFruitsCategory.id,
      title: 'Medjool Dates & Figs',
      slug: 'medjool-dates-figs',
      shortDescription: 'Caramel-soft jumbo Medjool dates & honey-sweet dried Turkish figs.',
      description: 'Caramel-sweet, fleshy jumbo Medjool dates paired with tender Turkish Anjeer (dried figs). Zero added sugar, packed with natural iron and potassium.',
      brand: 'Nutty Girl',
      foodType: 'Vegetarian',
      isOrganic: true,
      imageUrl: 'assets/prod-medjool-dates.jpg',
      variants: [
        { sku: 'NG-DAT-250G', packLabel: '250g Pouch', packSizeGrams: 250, priceInr: 480, mrpInr: 580, priceCents: 48000n, mrpCents: 58000n, stock: 100 },
        { sku: 'NG-DAT-500G', packLabel: '500g Jar', packSizeGrams: 500, priceInr: 920, mrpInr: 1100, priceCents: 92000n, mrpCents: 110000n, stock: 80 },
        { sku: 'NG-DAT-1KG', packLabel: '1kg Family Pack', packSizeGrams: 1000, priceInr: 1750, mrpInr: 2100, priceCents: 175000n, mrpCents: 210000n, stock: 35 },
      ],
    },
    {
      categoryId: dryFruitsCategory.id,
      title: 'Apricots & Cranberries',
      slug: 'apricots-cranberries',
      shortDescription: 'Sun-dried golden apricots, ruby cranberries, and sweet black raisins.',
      description: 'Velvety golden Malatya apricots combined with succulent ruby cranberries and seedless black raisins. High in Vitamin A and cellular antioxidants.',
      brand: 'Nutty Girl',
      foodType: 'Vegetarian',
      isOrganic: true,
      imageUrl: 'assets/prod-apricots.jpg',
      variants: [
        { sku: 'NG-APR-250G', packLabel: '250g Pouch', packSizeGrams: 250, priceInr: 450, mrpInr: 550, priceCents: 45000n, mrpCents: 55000n, stock: 95 },
        { sku: 'NG-APR-500G', packLabel: '500g Jar', packSizeGrams: 500, priceInr: 850, mrpInr: 1050, priceCents: 85000n, mrpCents: 105000n, stock: 75 },
        { sku: 'NG-APR-1KG', packLabel: '1kg Family Pack', packSizeGrams: 1000, priceInr: 1550, mrpInr: 1900, priceCents: 155000n, mrpCents: 190000n, stock: 30 },
      ],
    },
    {
      categoryId: nutsCategory.id,
      title: 'Rosemary Trail Trio',
      slug: 'rosemary-mixed-nuts',
      shortDescription: 'Almonds, cashews, pecans & hazelnuts slow-roasted with fresh rosemary.',
      description: 'Chef signature hearth roast featuring almonds, cashews, pecans, and hazelnuts gently tossed in extra virgin olive oil, sea salt, and fresh garden rosemary.',
      brand: 'Nutty Girl',
      foodType: 'Vegetarian',
      isOrganic: false,
      imageUrl: 'assets/prod-mixed-nuts.jpg',
      variants: [
        { sku: 'NG-ROS-240G', packLabel: '240g Glass Jar', packSizeGrams: 240, priceInr: 590, mrpInr: 720, priceCents: 59000n, mrpCents: 72000n, stock: 80 },
        { sku: 'NG-ROS-480G', packLabel: '480g Jar', packSizeGrams: 480, priceInr: 1100, mrpInr: 1350, priceCents: 110000n, mrpCents: 135000n, stock: 50 },
      ],
    },
    {
      categoryId: dryFruitsCategory.id,
      title: 'Ruby Dried Cranberries',
      slug: 'ruby-cranberries',
      shortDescription: 'Tart-sweet whole sun-dried cranberries ideal for trail mixes and salads.',
      description: 'Whole sun-dried tart ruby cranberries infused with mild apple juice sweetness. Rich in proanthocyanidins and Vitamin C.',
      brand: 'Nutty Girl',
      foodType: 'Vegetarian',
      isOrganic: true,
      imageUrl: 'assets/prod-cranberries.jpg',
      variants: [
        { sku: 'NG-CRN-250G', packLabel: '250g Pouch', packSizeGrams: 250, priceInr: 350, mrpInr: 420, priceCents: 35000n, mrpCents: 42000n, stock: 110 },
        { sku: 'NG-CRN-500G', packLabel: '500g Jar', packSizeGrams: 500, priceInr: 650, mrpInr: 790, priceCents: 65000n, mrpCents: 79000n, stock: 70 },
        { sku: 'NG-CRN-1KG', packLabel: '1kg Family Pack', packSizeGrams: 1000, priceInr: 1200, mrpInr: 1450, priceCents: 120000n, mrpCents: 145000n, stock: 35 },
      ],
    },
  ];

  for (const item of productsData) {
    const product = await prisma.product.upsert({
      where: { slug: item.slug },
      update: {
        title: item.title,
        shortDescription: item.shortDescription,
        description: item.description,
        brand: item.brand,
        foodType: item.foodType,
        isOrganic: item.isOrganic,
      },
      create: {
        categoryId: item.categoryId,
        title: item.title,
        slug: item.slug,
        shortDescription: item.shortDescription,
        description: item.description,
        brand: item.brand,
        foodType: item.foodType,
        isOrganic: item.isOrganic,
        status: 'ACTIVE',
      },
    });

    // Upsert primary image
    const existingImg = await prisma.productImage.findFirst({
      where: { productId: product.id },
    });
    if (!existingImg) {
      await prisma.productImage.create({
        data: {
          productId: product.id,
          url: item.imageUrl,
          altText: item.title,
          sortOrder: 0,
        },
      });
    }

    // Upsert variants and stock
    for (const v of item.variants) {
      const variant = await prisma.productVariant.upsert({
        where: { sku: v.sku },
        update: {
          packLabel: v.packLabel,
          packSizeGrams: v.packSizeGrams,
          priceInr: v.priceInr,
          mrpInr: v.mrpInr,
          priceCents: v.priceCents,
          mrpCents: v.mrpCents,
          currency: 'INR',
          isActive: true,
        },
        create: {
          productId: product.id,
          sku: v.sku,
          packLabel: v.packLabel,
          packSizeGrams: v.packSizeGrams,
          priceInr: v.priceInr,
          mrpInr: v.mrpInr,
          priceCents: v.priceCents,
          mrpCents: v.mrpCents,
          currency: 'INR',
          isActive: true,
        },
      });

      // Upsert inventory batch
      await prisma.inventory.upsert({
        where: {
          variantId_warehouseCode_batchNumber: {
            variantId: variant.id,
            warehouseCode: 'WH-MUMBAI-01',
            batchNumber: 'BATCH-2026-NOV-01',
          },
        },
        update: { availableQty: v.stock },
        create: {
          variantId: variant.id,
          warehouseCode: 'WH-MUMBAI-01',
          batchNumber: 'BATCH-2026-NOV-01',
          availableQty: v.stock,
          reservedQty: 0,
          manufacturedDate: new Date('2026-11-01'),
          expiryDate: new Date('2027-11-01'),
        },
      });
    }
  }

  console.log('Successfully seeded all 10 products with 29 variants in Indian Rupees (INR)!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
