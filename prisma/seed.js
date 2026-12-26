const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Anvika Bakers enterprise database...');

  // 1. Default Site Settings (Non-GST registered)
  await prisma.siteSetting.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      bakeryName: 'Anvika Bakers',
      contactPhone: '9876543210',
      whatsappNumber: '919876543210',
      email: 'hello@anvikabakers.in',
      kitchenAddress: 'Gomti Nagar, Lucknow, Uttar Pradesh - 226010',
      allowGuestCheckout: true,
      isGstRegistered: false,
      gstRatePercent: 0,
    },
  });

  // 2. Seed Admin & Kitchen Staff Users (override via env vars in production)
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'ChangeMeAdmin#2026!';
  const kitchenPassword = process.env.SEED_KITCHEN_PASSWORD || 'ChangeMeKitchen#2026!';

  const adminHash = await bcrypt.hash(adminPassword, 10);
  await prisma.adminUser.upsert({
    where: { email: 'admin@anvikabakers.com' },
    update: {},
    create: {
      email: 'admin@anvikabakers.com',
      passwordHash: adminHash,
      name: 'Anvika Master Baker',
      role: 'SUPER_ADMIN',
    },
  });

  const kitchenHash = await bcrypt.hash(kitchenPassword, 10);
  await prisma.adminUser.upsert({
    where: { email: 'kitchen@anvikabakers.com' },
    update: {},
    create: {
      email: 'kitchen@anvikabakers.com',
      passwordHash: kitchenHash,
      name: 'Gomti Nagar Kitchen Team',
      role: 'KITCHEN_STAFF',
    },
  });

  // 3. Seed Demo Customer User + Saved Address
  const custHash = await bcrypt.hash('Priya123!', 10);
  const demoCustomer = await prisma.customerUser.upsert({
    where: { email: 'priya@example.com' },
    update: {},
    create: {
      fullName: 'Priya Verma',
      email: 'priya@example.com',
      phone: '9876543210',
      passwordHash: custHash,
    },
  });

  const existingAddr = await prisma.address.findFirst({ where: { customerId: demoCustomer.id } });
  if (!existingAddr) {
    await prisma.address.create({
      data: {
        customerId: demoCustomer.id,
        fullName: 'Priya Verma',
        phone: '9876543210',
        houseNumber: 'Flat 302, Tower B',
        street: 'Rohtas Presidential Heights, Vibhuti Khand',
        landmark: 'Near Summit Building',
        area: 'Gomti Nagar',
        pincode: '226010',
        addressType: 'HOME',
        isDefault: true,
      },
    });
  }

  // 4. Seed Lucknow Delivery Zones
  const zones = [
    { name: 'Gomti Nagar', pincodes: '226010', deliveryCharge: 0, minOrderAmount: 299, estimatedHours: 2 },
    { name: 'Gomti Nagar Extension', pincodes: '226010,226028', deliveryCharge: 40, minOrderAmount: 399, estimatedHours: 2.5 },
    { name: 'Indira Nagar', pincodes: '226016', deliveryCharge: 30, minOrderAmount: 349, estimatedHours: 2.5 },
    { name: 'Chinhat', pincodes: '226028', deliveryCharge: 50, minOrderAmount: 499, estimatedHours: 3 },
  ];
  for (const z of zones) {
    await prisma.deliveryZone.upsert({
      where: { name: z.name },
      update: {},
      create: z,
    });
  }

  // 5. Seed Delivery Slots
  const slots = [
    { slotWindow: '10:00 AM - 1:00 PM', label: 'Morning', maxCapacity: 15, cutoffHours: 2 },
    { slotWindow: '2:00 PM - 5:00 PM', label: 'Afternoon', maxCapacity: 15, cutoffHours: 2 },
    { slotWindow: '6:00 PM - 9:00 PM', label: 'Evening', maxCapacity: 20, cutoffHours: 2 },
  ];
  for (const slot of slots) {
    await prisma.deliverySlot.upsert({
      where: { slotWindow: slot.slotWindow },
      update: {},
      create: slot,
    });
  }

  // 6. Seed Coupons
  const coupons = [
    { code: 'WELCOME10', discountType: 'PERCENTAGE', discountValue: 10, minCartValue: 499, maxDiscount: 150, usageLimit: 500 },
    { code: 'LUCKNOW100', discountType: 'FIXED', discountValue: 100, minCartValue: 899, usageLimit: 200 },
    { code: 'CELEBRATE15', discountType: 'PERCENTAGE', discountValue: 15, minCartValue: 1299, maxDiscount: 300, usageLimit: 100 },
  ];
  for (const c of coupons) {
    await prisma.coupon.upsert({
      where: { code: c.code },
      update: {},
      create: c,
    });
  }

  // 7. Seed Add-ons & Combo Packs
  const addons = [
    { name: 'Magic Birthday Sparkler Candle', category: 'sparkler', price: 99, imageUrl: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?w=400&q=80' },
    { name: 'Golden Metallic Number Candles', category: 'candle', price: 149, imageUrl: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=400&q=80' },
    { name: 'Happy Birthday Rose Gold Banner', category: 'banner', price: 199, imageUrl: 'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=400&q=80' },
    { name: 'Handcrafted Celebration Greeting Card', category: 'banner', price: 79, imageUrl: 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?w=400&q=80' },
    { name: 'Fresh Red Rose Bouquet (8 Roses)', category: 'flower', price: 499, imageUrl: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=400&q=80' },
    { name: 'Artisan Belgian Chocolate Box (6 Pcs)', category: 'chocolate', price: 349, imageUrl: 'https://images.unsplash.com/photo-1548741487-18d16a1a083c?w=400&q=80' },
  ];
  for (const addon of addons) {
    const existing = await prisma.addon.findFirst({ where: { name: addon.name } });
    if (!existing) await prisma.addon.create({ data: addon });
  }

  // 8. Seed Full Catalog of 100% Pure Veg Products
  const products = [
    {
      name: 'Belgian Dark Chocolate Truffle Cake',
      slug: 'belgian-dark-chocolate-truffle',
      category: 'birthday',
      occasion: 'Birthday',
      description: 'Rich 54% dark Belgian chocolate ganache layered over moist 100% eggless sponge. A Gomti Nagar signature.',
      imageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&q=80',
      galleryJson: JSON.stringify([
        'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&q=80',
        'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?w=800&q=80',
      ]),
      flavorsJson: JSON.stringify(['Dark Belgian Chocolate', 'Hazelnut Crunch', 'Mocha Fudge']),
      isBestseller: true,
      isFeatured: true,
      isPhotoCake: true,
      variants: [
        { weightLabel: '500g', price: 649 },
        { weightLabel: '1kg', price: 1199 },
        { weightLabel: '1.5kg', price: 1749 },
        { weightLabel: '2kg', price: 2299 },
      ],
    },
    {
      name: 'Exotic Fresh Pineapple Cream Cake',
      slug: 'fresh-pineapple-cream-cake',
      category: 'birthday',
      occasion: 'Birthday',
      description: 'Infused with fresh caramelized pineapple compote, airy eggless vanilla sponge, and light whipped dairy cream.',
      imageUrl: 'https://images.unsplash.com/photo-1535141192574-5d4897c13136?w=800&q=80',
      flavorsJson: JSON.stringify(['Classic Pineapple', 'Pineapple Mango', 'Vanilla Berry']),
      isBestseller: true,
      isFeatured: true,
      isPhotoCake: true,
      variants: [
        { weightLabel: '500g', price: 549 },
        { weightLabel: '1kg', price: 999 },
        { weightLabel: '1.5kg', price: 1449 },
        { weightLabel: '2kg', price: 1899 },
      ],
    },
    {
      name: 'Royal Red Velvet Cream Cheese Cake',
      slug: 'royal-red-velvet-cream-cheese',
      category: 'anniversary',
      occasion: 'Anniversary',
      description: 'Crimson cocoa sponge layered with silky eggless cream cheese frosting and dusted with red velvet crumbs.',
      imageUrl: 'https://images.unsplash.com/photo-1616541823729-00fe0aacd32c?w=800&q=80',
      flavorsJson: JSON.stringify(['Red Velvet Cream Cheese', 'Strawberry Velvet']),
      isBestseller: true,
      isFeatured: true,
      isPhotoCake: true,
      variants: [
        { weightLabel: '500g', price: 699 },
        { weightLabel: '1kg', price: 1299 },
        { weightLabel: '2kg', price: 2499 },
      ],
    },
    {
      name: 'Custom Edible Photo Celebration Cake',
      slug: 'custom-edible-photo-cake',
      category: 'photo-cake',
      occasion: 'Birthday',
      description: 'Upload your cherished memory! Printed with 100% food-grade edible colours on sugar sheet over your chosen flavor.',
      imageUrl: 'https://images.unsplash.com/photo-1621303837174-89787a7d4729?w=800&q=80',
      flavorsJson: JSON.stringify(['Chocolate Truffle', 'Butterscotch', 'Pineapple', 'Black Forest']),
      isBestseller: true,
      isPhotoCake: true,
      variants: [
        { weightLabel: '1kg', price: 1399 },
        { weightLabel: '1.5kg', price: 1999 },
        { weightLabel: '2kg', price: 2599 },
        { weightLabel: '3kg+', price: 3899 },
      ],
    },
    {
      name: 'Korean Bento Mini Pastel Cake',
      slug: 'korean-bento-lunchbox-cake',
      category: 'bento',
      occasion: 'Congratulations',
      description: 'Adorable 300g Korean-style minimalist cake packed in an eco-friendly bento box with custom piped message.',
      imageUrl: 'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?w=800&q=80',
      flavorsJson: JSON.stringify(['Belgian Chocolate', 'Strawberry Cream', 'Vanilla Funfetti']),
      isBestseller: false,
      isFeatured: true,
      isPhotoCake: false,
      variants: [{ weightLabel: 'Bento (300g)', price: 399 }],
    },
    {
      name: 'Lotus Biscoff Jar Cake Duo (Set of 2)',
      slug: 'lotus-biscoff-jar-cake-duo',
      category: 'jar',
      occasion: 'Festive',
      description: 'Layered eggless sponge, spiced Belgian Biscoff mousse, and crunchy biscuit crumble in reusable glass jars.',
      imageUrl: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=800&q=80',
      flavorsJson: JSON.stringify(['Lotus Biscoff', 'Nutella Ferrero', 'Red Velvet']),
      isBestseller: false,
      isFeatured: true,
      isPhotoCake: false,
      variants: [{ weightLabel: 'Set of 2 Jars', price: 449 }, { weightLabel: 'Set of 4 Jars', price: 849 }],
    },
    {
      name: 'Assorted Gourmet Cupcake Box (6 Pcs)',
      slug: 'assorted-gourmet-cupcakes',
      category: 'cupcake',
      occasion: 'Baby Shower',
      description: 'Box of 6 handcrafted 100% eggless cupcakes topped with Belgian chocolate swirls, berry cream, and rose gold pearls.',
      imageUrl: 'https://images.unsplash.com/photo-1519869325930-281384150729?w=800&q=80',
      flavorsJson: JSON.stringify(['Assorted Signature', 'All Chocolate', 'Vanilla & Berry']),
      isBestseller: false,
      isFeatured: false,
      isPhotoCake: false,
      variants: [{ weightLabel: 'Box of 6', price: 499 }, { weightLabel: 'Box of 12', price: 949 }],
    },
    {
      name: 'Ivory & Rose Gold Two-Tier Wedding Cake',
      slug: 'ivory-rose-gold-wedding-cake',
      category: 'wedding',
      occasion: 'Wedding',
      description: 'Elegant two-tier 100% pure veg celebration cake finished in smooth buttercream, edible gold leaf, and fresh floral accents.',
      imageUrl: 'https://images.unsplash.com/photo-1535254973040-607b474cb50d?w=800&q=80',
      flavorsJson: JSON.stringify(['Belgian Chocolate', 'Red Velvet', 'Vanilla Almond Praline']),
      prepTimeHours: 24,
      isBestseller: false,
      isFeatured: true,
      isPhotoCake: false,
      variants: [
        { weightLabel: '2kg', price: 2999 },
        { weightLabel: '3kg+', price: 4499 },
      ],
    },
  ];

  for (const prod of products) {
    const existing = await prisma.product.findUnique({ where: { slug: prod.slug } });
    if (!existing) {
      const created = await prisma.product.create({
        data: {
          name: prod.name,
          slug: prod.slug,
          category: prod.category,
          occasion: prod.occasion,
          description: prod.description,
          imageUrl: prod.imageUrl,
          galleryJson: prod.galleryJson || null,
          flavorsJson: prod.flavorsJson || null,
          prepTimeHours: prod.prepTimeHours || 3,
          isBestseller: prod.isBestseller,
          isFeatured: prod.isFeatured,
          isPhotoCake: prod.isPhotoCake,
          variants: { create: prod.variants },
        },
      });

      // Seed verified review for bestsellers
      if (prod.isBestseller) {
        await prisma.review.create({
          data: {
            productId: created.id,
            customerId: demoCustomer.id,
            authorName: 'Ananya Srivastava (Gomti Nagar)',
            rating: 5,
            comment: 'Super fresh, soft eggless sponge and delivered right on time in the afternoon slot!',
            isVerified: true,
            isApproved: true,
          },
        });
      }
    }
  }

  console.log('✓ Full Anvika Bakers enterprise database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
