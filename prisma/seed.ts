import { randomBytes, scryptSync } from 'node:crypto';
import {
  PrismaClient,
  ListingType,
  ProductStockStatus,
  RfqStatus,
  ReviewStatus,
  UserRole,
  VendorStatus,
  OrderStatus,
  PaymentStatus,
  SubOrderStatus,
} from '@prisma/client';
import { mockProducts } from '../src/data/products';
import { mockRFQs } from '../src/data/rfqs';
import { mockReviews } from '../src/data/reviews';
import type { ProductCategory, ProductStockStatus as PrototypeStockStatus, ListingType as PrototypeListingType } from '../src/types/product';
import type { RFQStatus as PrototypeRFQStatus } from '../src/types/rfq';
import type { ReviewStatus as PrototypeReviewStatus } from '../src/types/review';

const prisma = new PrismaClient();

function hashPassword(plain: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(plain, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

function mapListingType(type: PrototypeListingType): ListingType {
  return type === 'b2c-retail' ? ListingType.B2C_RETAIL : ListingType.B2B_BULK;
}

function mapStockStatus(status: PrototypeStockStatus): ProductStockStatus {
  switch (status) {
    case 'low-stock':
      return ProductStockStatus.LOW_STOCK;
    case 'out-of-stock':
      return ProductStockStatus.OUT_OF_STOCK;
    case 'pre-order':
      return ProductStockStatus.PRE_ORDER;
    case 'in-stock':
    default:
      return ProductStockStatus.IN_STOCK;
  }
}

function mapRfqStatus(status: PrototypeRFQStatus): RfqStatus {
  switch (status) {
    case 'counter':
      return RfqStatus.COUNTER;
    case 'accepted':
      return RfqStatus.ACCEPTED;
    case 'rejected':
      return RfqStatus.REJECTED;
    case 'contract':
      return RfqStatus.CONTRACT;
    case 'pending':
    default:
      return RfqStatus.PENDING;
  }
}

function mapReviewStatus(status: PrototypeReviewStatus): ReviewStatus {
  return status === 'hidden' ? ReviewStatus.HIDDEN : ReviewStatus.PUBLISHED;
}

const CATEGORY_SEED: { slug: ProductCategory; name: string }[] = [
  { slug: 'coffee', name: 'Kopi & Cokelat' },
  { slug: 'cocoa', name: 'Kakao Fermentasi' },
  { slug: 'spices', name: 'Rempah Dapur' },
  { slug: 'herbal', name: 'Herbal & Jamu' },
  { slug: 'essential-oil', name: 'Minyak Atsiri' },
];

async function main() {
  const demoPassword = process.env.DEMO_PASSWORD;
  if (!demoPassword || demoPassword.length < 6) {
    throw new Error('DEMO_PASSWORD env variable must be set (min 6 characters) before seeding.');
  }

  const passwordHash = hashPassword(demoPassword);

  // 1. Seed Demo Accounts (buyer, vendor APPROVED, admin)
  const buyerUser = await prisma.user.upsert({
    where: { email: 'buyer@flojava.demo' },
    update: {
      name: 'Kala Cerita Roastery',
      role: UserRole.BUYER,
      companyName: 'Kala Cerita Roastery (Jakarta Selatan)',
      location: 'Jakarta Selatan',
      passwordHash,
    },
    create: {
      email: 'buyer@flojava.demo',
      name: 'Kala Cerita Roastery',
      role: UserRole.BUYER,
      companyName: 'Kala Cerita Roastery (Jakarta Selatan)',
      location: 'Jakarta Selatan',
      passwordHash,
    },
  });

  const vendorUser = await prisma.user.upsert({
    where: { email: 'vendor@flojava.demo' },
    update: {
      name: 'Hendra Syahputra',
      role: UserRole.VENDOR,
      companyName: 'Koperasi Petani Gayo Lestari',
      location: 'Takengon, Aceh Tengah',
      passwordHash,
    },
    create: {
      email: 'vendor@flojava.demo',
      name: 'Hendra Syahputra',
      role: UserRole.VENDOR,
      companyName: 'Koperasi Petani Gayo Lestari',
      location: 'Takengon, Aceh Tengah',
      passwordHash,
    },
  });

  await prisma.vendorProfile.upsert({
    where: { userId: vendorUser.id },
    update: {
      businessName: 'Koperasi Petani Gayo Lestari',
      location: 'Takengon, Aceh Tengah',
      description:
        'Koperasi produsen kopi spesialti dataran tinggi Gayo dan mitra petani Nusantara terverifikasi.',
      status: VendorStatus.APPROVED,
      verifiedAt: new Date(),
      isActive: true,
      documents: [
        { type: 'KTP', provided: true },
        { type: 'NIB', provided: true },
        { type: 'NPWP', provided: true },
      ],
    },
    create: {
      userId: vendorUser.id,
      businessName: 'Koperasi Petani Gayo Lestari',
      location: 'Takengon, Aceh Tengah',
      description:
        'Koperasi produsen kopi spesialti dataran tinggi Gayo dan mitra petani Nusantara terverifikasi.',
      status: VendorStatus.APPROVED,
      verifiedAt: new Date(),
      isActive: true,
      documents: [
        { type: 'KTP', provided: true },
        { type: 'NIB', provided: true },
        { type: 'NPWP', provided: true },
      ],
    },
  });

  await prisma.user.upsert({
    where: { email: 'admin@flojava.demo' },
    update: {
      name: 'Admin Flojava',
      role: UserRole.ADMIN,
      companyName: 'PT Flojava Nusantara Digital',
      location: 'Bandung, Jawa Barat',
      passwordHash,
    },
    create: {
      email: 'admin@flojava.demo',
      name: 'Admin Flojava',
      role: UserRole.ADMIN,
      companyName: 'PT Flojava Nusantara Digital',
      location: 'Bandung, Jawa Barat',
      passwordHash,
    },
  });

  // 2. Seed Categories
  const categoryMap = new Map<string, string>();
  for (const cat of CATEGORY_SEED) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name },
      create: { slug: cat.slug, name: cat.name },
    });
    categoryMap.set(cat.slug, record.id);
  }

  // 3. Seed Products from src/data/products.ts
  const productIdMap = new Map<string, string>();
  for (const p of mockProducts) {
    const categoryId = categoryMap.get(p.category) ?? categoryMap.get('coffee');
    if (!categoryId) {
      throw new Error(`Missing category for product ${p.slug}`);
    }

    const existing = await prisma.product.findUnique({ where: { slug: p.slug } });
    if (existing) {
      productIdMap.set(p.id, existing.id);
      continue;
    }

    const created = await prisma.product.create({
      data: {
        id: p.id,
        slug: p.slug,
        vendorId: vendorUser.id,
        categoryId,
        name: p.name,
        shortName: p.shortName,
        shortDescription: p.shortDescription,
        description: p.description,
        listingType: mapListingType(p.listingType),
        originRegion: p.origin.region,
        originProvince: p.origin.province,
        originIsland: p.origin.island,
        stockStatus: mapStockStatus(p.stock),
        stockKg: p.stockKg,
        minOrderKg: p.minOrderKg,
        basePrice: p.price,
        isActive: true,
        isFeatured: p.badges.includes('featured'),
        seoTitle: p.name,
        seoDescription: p.shortDescription,
        images: {
          create: {
            url: p.thumbnail,
            alt: p.name,
            isPrimary: true,
            sortOrder: 0,
          },
        },
        variants: p.variants?.length
          ? {
              create: p.variants.map((v) => ({
                id: v.id,
                sizeGram: v.unit === 'kg' ? v.size * 1000 : v.size,
                unit: v.unit,
                price: v.price,
                stock: v.stock,
                sku: v.sku ?? null,
              })),
            }
          : undefined,
        tieredPrices: p.tieredPricing.length
          ? {
              create: p.tieredPricing.map((t) => ({
                minKg: t.minKg,
                maxKg: t.maxKg,
                pricePerKg: t.pricePerKg,
              })),
            }
          : undefined,
        coffeeAttribute: {
          create: {
            variety: p.spec.variety ?? null,
            process: p.spec.process ?? null,
            moisture: p.spec.moisture ?? null,
            defectRate: p.spec.defectRate ?? null,
            altitude: p.spec.altitude ?? null,
            cuppingScore: p.spec.cuppingScore ?? null,
            flavorNotes: p.spec.flavorNotes ?? [],
            certifications: p.spec.certifications ?? [],
          },
        },
        discounts: p.originalPrice
          ? {
              create: {
                originalPrice: p.originalPrice,
                discountedPrice: p.price,
                percent: Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100),
                label: 'Promo Terbatas',
              },
            }
          : undefined,
      },
    });

    productIdMap.set(p.id, created.id);
  }

  // 4. Seed RFQs + RfqEvents from src/data/rfqs.ts
  for (const r of mockRFQs) {
    const dbProductId = productIdMap.get(r.productId) ?? r.productId;
    const existingRfq = await prisma.rfq.findUnique({ where: { id: r.id } });
    if (existingRfq) continue;

    const eventsToCreate: { type: string; actorId: string; payload: object; createdAt: Date }[] = [
      {
        type: 'CREATED',
        actorId: buyerUser.id,
        payload: {
          requestedKg: r.requestedKg,
          offeredPrice: r.offeredPricePerKg,
          sampleRequested: r.sampleRequested,
        },
        createdAt: new Date(r.requestedAt),
      },
    ];

    if (r.counterPricePerKg) {
      eventsToCreate.push({
        type: 'COUNTERED',
        actorId: vendorUser.id,
        payload: { counterPrice: r.counterPricePerKg },
        createdAt: new Date(r.updatedAt),
      });
    }

    if (r.status === 'accepted' || r.status === 'contract') {
      eventsToCreate.push({
        type: 'ACCEPTED',
        actorId: buyerUser.id,
        payload: { finalPrice: r.finalPricePerKg ?? r.counterPricePerKg ?? r.offeredPricePerKg },
        createdAt: new Date(r.updatedAt),
      });
    }

    await prisma.rfq.create({
      data: {
        id: r.id,
        productId: dbProductId,
        buyerId: buyerUser.id,
        vendorId: vendorUser.id,
        requestedKg: r.requestedKg,
        offeredPrice: r.offeredPricePerKg,
        counterPrice: r.counterPricePerKg ?? null,
        finalPrice: r.finalPricePerKg ?? null,
        status: mapRfqStatus(r.status),
        sampleRequested: r.sampleRequested,
        notes: r.notes,
        createdAt: new Date(r.requestedAt),
        updatedAt: new Date(r.updatedAt),
        events: {
          create: eventsToCreate,
        },
      },
    });
  }

  // 5. Seed Completed Orders + OrderItems + Reviews from src/data/reviews.ts
  for (const rev of mockReviews) {
    const existingReview = await prisma.review.findUnique({ where: { id: rev.id } });
    if (existingReview) continue;

    const dbProductId = productIdMap.get(rev.productId) ?? rev.productId;
    const reviewerEmail = `${rev.buyerName.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@flojava.demo`;

    const reviewer = await prisma.user.upsert({
      where: { email: reviewerEmail },
      update: { name: rev.buyerName },
      create: {
        email: reviewerEmail,
        name: rev.buyerName,
        role: UserRole.BUYER,
        passwordHash,
      },
    });

    const productRow = await prisma.product.findUnique({ where: { id: dbProductId } });
    const unitPrice = productRow ? Number(productRow.basePrice) : 100000;

    const existingOrder = await prisma.order.findUnique({
      where: { orderNumber: rev.orderId },
      include: { subOrders: { include: { items: true } } },
    });

    let orderItemId: string;

    if (existingOrder && existingOrder.subOrders[0]?.items[0]) {
      orderItemId = existingOrder.subOrders[0].items[0].id;
    } else {
      const createdOrder = await prisma.order.create({
        data: {
          orderNumber: rev.orderId,
          buyerId: reviewer.id,
          status: OrderStatus.COMPLETED,
          subtotal: unitPrice,
          shippingCost: 25000,
          total: unitPrice + 25000,
          paymentStatus: PaymentStatus.PAID,
          midtransOrderId: `MID-${rev.orderId}`,
          address: {
            recipient: rev.buyerName,
            city: 'Indonesia',
            postalCode: '12345',
          },
          createdAt: new Date(rev.createdAt),
          subOrders: {
            create: {
              vendorId: vendorUser.id,
              status: SubOrderStatus.DONE,
              subtotal: unitPrice,
              shipping: 25000,
              items: {
                create: {
                  productId: dbProductId,
                  productName: rev.productName,
                  unitPrice,
                  quantity: 1,
                  subtotal: unitPrice,
                },
              },
            },
          },
        },
        include: {
          subOrders: {
            include: { items: true },
          },
        },
      });
      orderItemId = createdOrder.subOrders[0].items[0].id;
    }

    await prisma.review.create({
      data: {
        id: rev.id,
        productId: dbProductId,
        buyerId: reviewer.id,
        orderItemId,
        score: rev.score,
        title: rev.title ?? null,
        body: rev.body,
        vendorReply: rev.vendorReply ?? null,
        status: mapReviewStatus(rev.status),
        helpfulCount: rev.helpfulCount,
        createdAt: new Date(rev.createdAt),
        updatedAt: new Date(rev.updatedAt),
      },
    });
  }

  // Ensure demo buyer also has a completed order (FLJ-2026-001) ready to review in M6
  const demoOrderExists = await prisma.order.findUnique({
    where: { orderNumber: 'FLJ-2026-001' },
  });
  if (!demoOrderExists) {
    const firstProduct = await prisma.product.findUnique({ where: { id: 'prod-001' } });
    if (firstProduct) {
      const unitPrice = Number(firstProduct.basePrice);
      await prisma.order.create({
        data: {
          orderNumber: 'FLJ-2026-001',
          buyerId: buyerUser.id,
          status: OrderStatus.COMPLETED,
          subtotal: unitPrice * 50,
          shippingCost: 150000,
          total: unitPrice * 50 + 150000,
          paymentStatus: PaymentStatus.PAID,
          midtransOrderId: 'MID-FLJ-2026-001',
          address: {
            recipient: 'Kala Cerita Roastery',
            city: 'Jakarta Selatan',
            postalCode: '12160',
          },
          subOrders: {
            create: {
              vendorId: vendorUser.id,
              status: SubOrderStatus.DONE,
              subtotal: unitPrice * 50,
              shipping: 150000,
              items: {
                create: {
                  productId: firstProduct.id,
                  productName: firstProduct.name,
                  unitPrice,
                  quantity: 50,
                  subtotal: unitPrice * 50,
                },
              },
            },
          },
        },
      });
    }
  }

  const [userCount, productCount, rfqCount, reviewCount] = await Promise.all([
    prisma.user.count(),
    prisma.product.count(),
    prisma.rfq.count(),
    prisma.review.count(),
  ]);

  console.log(
    `Seed completed: users=${userCount}, products=${productCount}, rfqs=${rfqCount}, reviews=${reviewCount}`
  );
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
