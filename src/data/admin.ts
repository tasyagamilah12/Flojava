import {
  VendorRecord,
  Complaint,
  TransactionRecord,
  TransactionCategory,
  CategoryRecord,
} from '@/types/admin';

// Deterministic Mulberry32 PRNG so charts stay stable between renders
function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function isoDaysAgo(daysAgo: number, hourOffset = 10): string {
  const d = new Date();
  d.setHours(hourOffset, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString();
}

export const mockVendors: VendorRecord[] = [
  {
    id: 'ven-001',
    businessName: 'Koperasi Petani Gayo Lestari',
    ownerName: 'Hendra Syahputra',
    city: 'Takengon, Aceh Tengah',
    status: 'approved',
    productCount: 4,
    totalSales: 84500000,
    documents: [
      { type: 'KTP', provided: true },
      { type: 'NIB', provided: true },
      { type: 'NPWP', provided: true },
    ],
    submittedAt: isoDaysAgo(45, 9),
    verifiedAt: isoDaysAgo(42, 14),
  },
  {
    id: 'ven-002',
    businessName: 'Koperasi Tani Sa’dan Sapan Toraja',
    ownerName: 'Yohanes Rantetampang',
    city: 'Toraja Utara, Sulawesi Selatan',
    status: 'approved',
    productCount: 3,
    totalSales: 67200000,
    documents: [
      { type: 'KTP', provided: true },
      { type: 'NIB', provided: true },
      { type: 'NPWP', provided: true },
    ],
    submittedAt: isoDaysAgo(38, 11),
    verifiedAt: isoDaysAgo(35, 16),
  },
  {
    id: 'ven-003',
    businessName: 'Kelompok Tani Giri Tilu Pangalengan',
    ownerName: 'Deden Kurniawan',
    city: 'Bandung, Jawa Barat',
    status: 'approved',
    productCount: 5,
    totalSales: 53800000,
    documents: [
      { type: 'KTP', provided: true },
      { type: 'NIB', provided: true },
      { type: 'NPWP', provided: true },
    ],
    submittedAt: isoDaysAgo(32, 8),
    verifiedAt: isoDaysAgo(29, 10),
  },
  {
    id: 'ven-004',
    businessName: 'Koperasi Simpang Lima Flores',
    ownerName: 'Fransiskus Ndoa',
    city: 'Ende, Nusa Tenggara Timur',
    status: 'approved',
    productCount: 3,
    totalSales: 41900000,
    documents: [
      { type: 'KTP', provided: true },
      { type: 'NIB', provided: true },
      { type: 'NPWP', provided: true },
    ],
    submittedAt: isoDaysAgo(26, 13),
    verifiedAt: isoDaysAgo(23, 15),
  },
  {
    id: 'ven-005',
    businessName: 'UD Rempah Agung Maluku',
    ownerName: 'Rahmawati Pattimura',
    city: 'Ambon, Maluku',
    status: 'pending',
    productCount: 0,
    totalSales: 0,
    documents: [
      { type: 'KTP', provided: true },
      { type: 'NIB', provided: true },
      { type: 'NPWP', provided: true },
    ],
    submittedAt: isoDaysAgo(2, 10),
  },
  {
    id: 'ven-006',
    businessName: 'CV Atsiri Sejahtera Kerinci',
    ownerName: 'Bagus Prasetyo',
    city: 'Sungai Penuh, Jambi',
    status: 'pending',
    productCount: 0,
    totalSales: 0,
    documents: [
      { type: 'KTP', provided: true },
      { type: 'NIB', provided: false },
      { type: 'NPWP', provided: true },
    ],
    submittedAt: isoDaysAgo(1, 15),
  },
  {
    id: 'ven-007',
    businessName: 'Tani Makmur Herbal Mandiri',
    ownerName: 'Slamet Widodo',
    city: 'Wonogiri, Jawa Tengah',
    status: 'rejected',
    productCount: 0,
    totalSales: 0,
    documents: [
      { type: 'KTP', provided: true },
      { type: 'NIB', provided: false },
      { type: 'NPWP', provided: false },
    ],
    submittedAt: isoDaysAgo(14, 9),
    rejectionReason: 'Dokumen NIB dan NPWP usaha belum dilampirkan serta alamat gudang tidak dapat diverifikasi.',
  },
  {
    id: 'ven-008',
    businessName: 'Koperasi Perkebunan Kintamani Subak',
    ownerName: 'I Made Suardika',
    city: 'Bangli, Bali',
    status: 'inactive',
    productCount: 2,
    totalSales: 18400000,
    documents: [
      { type: 'KTP', provided: true },
      { type: 'NIB', provided: true },
      { type: 'NPWP', provided: true },
    ],
    submittedAt: isoDaysAgo(60, 10),
    verifiedAt: isoDaysAgo(57, 14),
  },
];

export const mockComplaints: Complaint[] = [
  {
    id: 'cmp-001',
    orderNumber: 'FLJ-2026-014',
    buyerName: 'Kala Cerita Roastery (Jakarta)',
    vendorName: 'Koperasi Petani Gayo Lestari',
    productName: 'Arabica Gayo Single Origin Grade 1',
    reason: 'Kadar air pada 2 karung terakhir mencapai 13,4% dan segel GrainPro bagian dalam sedikit robek saat diterima di gudang.',
    orderValue: 2500000,
    status: 'open',
    createdAt: isoDaysAgo(2, 11),
  },
  {
    id: 'cmp-002',
    orderNumber: 'FLJ-2026-018',
    buyerName: 'Nadia Kusuma (Bandung)',
    vendorName: 'Koperasi Simpang Lima Flores',
    productName: 'Flores Ende Arabica Washed (250g)',
    reason: 'Kemasan pouch kopi diterima dalam kondisi penyok dan katup one-way valve terlepas sehingga aroma berkurang.',
    orderValue: 125000,
    status: 'open',
    createdAt: isoDaysAgo(1, 16),
  },
  {
    id: 'cmp-003',
    orderNumber: 'FLJ-2026-021',
    buyerName: 'Arif Budiman (Yogyakarta)',
    vendorName: 'Kelompok Tani Giri Tilu Pangalengan',
    productName: 'Malabar Liberica Sun-Dried (200g)',
    reason: 'Pesanan yang dikirim hanya 1 kemasan padahal di invoice tercatat 2 kemasan 200g.',
    orderValue: 90000,
    status: 'open',
    createdAt: isoDaysAgo(0, 9),
  },
  {
    id: 'cmp-004',
    orderNumber: 'FLJ-2026-009',
    buyerName: 'Monogram Coffee Lab (Surabaya)',
    vendorName: 'Koperasi Tani Sa’dan Sapan Toraja',
    productName: 'Toraja Robusta Sapan Minanga (100g Sample)',
    reason: 'Pengiriman sampel terlambat 4 hari dari estimasi kurir reguler.',
    orderValue: 45000,
    status: 'resolved',
    resolution: 'rejected',
    refundAmount: 0,
    adminNote: 'Keterlambatan disebabkan kendala operasional ekspedisi; barang tiba dalam kondisi utuh dan layak seduh.',
    createdAt: isoDaysAgo(10, 10),
    resolvedAt: isoDaysAgo(8, 14),
  },
];

export const mockCategories: CategoryRecord[] = [
  { id: 'cat-001', slug: 'coffee', name: 'Kopi & Cokelat', productCount: 8 },
  { id: 'cat-002', slug: 'spices', name: 'Rempah Dapur', productCount: 4 },
  { id: 'cat-003', slug: 'herbal', name: 'Herbal & Jamu', productCount: 3 },
  { id: 'cat-004', slug: 'essential-oil', name: 'Minyak Atsiri', productCount: 2 },
];

function generateMockTransactions(): TransactionRecord[] {
  const rand = createSeededRandom(20260502);
  const approvedVendorIds = ['ven-001', 'ven-002', 'ven-003', 'ven-004'];
  const records: TransactionRecord[] = [];

  for (let i = 0; i < 120; i += 1) {
    // Spread across days 0..29 (last 30 days)
    const daysAgo = Math.floor(rand() * 30);
    const hourOffset = 8 + Math.floor(rand() * 12);

    // ~60% coffee, ~22% spices, ~18% herbal/essential-oil
    const catRoll = rand();
    let category: TransactionCategory = 'coffee';
    if (catRoll < 0.6) {
      category = 'coffee';
    } else if (catRoll < 0.82) {
      category = 'spices';
    } else if (catRoll < 0.91) {
      category = 'herbal';
    } else {
      category = 'essential-oil';
    }

    // Status distribution: ~84% paid, ~10% pending, ~6% failed
    const statusRoll = rand();
    let status: TransactionRecord['status'] = 'paid';
    if (statusRoll >= 0.94) {
      status = 'failed';
    } else if (statusRoll >= 0.84) {
      status = 'pending';
    }

    // Mix of B2C retail orders (45k–450k) and B2B bulk orders (1.2M–8.5M)
    const isBulk = rand() < 0.28;
    const rawTotal = isBulk
      ? 1200000 + Math.floor(rand() * 73) * 100000
      : 45000 + Math.floor(rand() * 41) * 10000;

    // Weight vendor probability slightly so top vendors differ naturally
    const vendorRoll = rand();
    let vendorId = approvedVendorIds[0];
    if (vendorRoll < 0.35) vendorId = 'ven-001';
    else if (vendorRoll < 0.63) vendorId = 'ven-002';
    else if (vendorRoll < 0.84) vendorId = 'ven-003';
    else vendorId = 'ven-004';

    records.push({
      id: `tx-${String(i + 1).padStart(3, '0')}`,
      date: isoDaysAgo(daysAgo, hourOffset),
      vendorId,
      category,
      total: rawTotal,
      status,
    });
  }

  return records.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export const mockTransactions: TransactionRecord[] = generateMockTransactions();
