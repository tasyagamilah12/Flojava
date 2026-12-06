import { Review } from '@/types/review';

export const mockReviews: Review[] = [
  // 1. prod-001 (arabica-gayo) — Score 5 with vendorReply
  {
    id: 'rev-001',
    productId: 'prod-001',
    productName: 'Arabica Gayo Single Origin Grade 1',
    productSlug: 'arabica-gayo-single-origin',
    buyerName: 'Budi Santoso',
    buyerInitial: 'B',
    orderId: 'FLJ-2026-002',
    score: 5,
    title: 'Kualitas Green Bean Sangat Konsisten',
    body: 'Karakter rasa rempah dan dark chocolate-nya sangat menonjol setelah kami roasting di profile medium. Moisture konsisten di 11.8%, sangat minim defect. Cocok sekali untuk house blend di coffeeshop kami.',
    vendorReply: 'Terima kasih Mas Budi! Senang mendengar green bean Gayo kami cocok untuk espresso blend di coffeeshop Anda. Ditunggu repeat order batch panen berikutnya!',
    status: 'published',
    createdAt: '2026-10-18T14:20:00Z',
    updatedAt: '2026-10-18T16:00:00Z',
    helpfulCount: 4,
  },

  // 2. prod-001 (arabica-gayo) — Score 4
  {
    id: 'rev-002',
    productId: 'prod-001',
    productName: 'Arabica Gayo Single Origin Grade 1',
    productSlug: 'arabica-gayo-single-origin',
    buyerName: 'Dewi Lestari',
    buyerInitial: 'D',
    orderId: 'FLJ-2026-004',
    score: 4,
    title: 'Aroma Segar, Pengiriman Cepat',
    body: 'Packaging karung goni berlapis grainpro aman saat sampai di Surabaya. Notes keasaman dan earthy khas Gayo-nya keluar manis. Sedikit ada bean kecil tapi masih masuk standar Grade 1.',
    status: 'published',
    createdAt: '2026-10-25T11:15:00Z',
    updatedAt: '2026-10-25T11:15:00Z',
    helpfulCount: 2,
  },

  // 3. prod-002 (toraja-robusta) — Score 5
  {
    id: 'rev-003',
    productId: 'prod-002',
    productName: 'Toraja Robusta Sapan Minanga Fine Selection',
    productSlug: 'toraja-robusta-sapan-minanga',
    buyerName: 'Hendra Pratama',
    buyerInitial: 'H',
    orderId: 'FLJ-2026-008',
    score: 5,
    title: 'Robusta Terbaik untuk Es Kopi Susu Kekinian',
    body: 'Body tebal dan ada hint roasted almond tanpa aroma earthy atau woody yang mengganggu. Dicampur susu UHT dan gula aren rasanya tetap dominan dan gurih. Langganan tetap!',
    status: 'published',
    createdAt: '2026-10-28T08:45:00Z',
    updatedAt: '2026-10-28T08:45:00Z',
    helpfulCount: 5,
  },

  // 4. prod-002 (toraja-robusta) — Score 3, status 'hidden' (for admin moderation test)
  {
    id: 'rev-004',
    productId: 'prod-002',
    productName: 'Toraja Robusta Sapan Minanga Fine Selection',
    productSlug: 'toraja-robusta-sapan-minanga',
    buyerName: 'Rian Wijaya',
    buyerInitial: 'R',
    orderId: 'FLJ-2026-012',
    score: 3,
    title: 'Perlu Sortasi Ulang Sedikit',
    body: 'Rasa kopinya mantap, tapi pada karung kedua ditemukan beberapa biji pecah (broken beans) yang lolos. Mohon QC sebelum pengiriman bulk lebih diperketat lagi.',
    status: 'hidden',
    createdAt: '2026-11-02T13:10:00Z',
    updatedAt: '2026-11-03T09:00:00Z',
    helpfulCount: 1,
  },

  // 5. prod-004 (java-preanger) — Score 4
  {
    id: 'rev-005',
    productId: 'prod-004',
    productName: 'Java Preanger Specialty Washed Gunung Tilu',
    productSlug: 'java-preanger-specialty-washed',
    buyerName: 'Siti Rahmawati',
    buyerInitial: 'S',
    orderId: 'FLJ-2026-015',
    score: 4,
    title: 'Acidity Bersih dan Segar',
    body: 'Karakter black tea dan bergamot-nya sangat elegan saat diseduh dengan V60. Aftertaste manis peach tahan lama di lidah. Sangat kami rekomendasikan untuk penikmat manual brew filter.',
    status: 'published',
    createdAt: '2026-11-05T10:30:00Z',
    updatedAt: '2026-11-05T10:30:00Z',
    helpfulCount: 3,
  },

  // 6. prod-004 (java-preanger) — Score 4
  {
    id: 'rev-006',
    productId: 'prod-004',
    productName: 'Java Preanger Specialty Washed Gunung Tilu',
    productSlug: 'java-preanger-specialty-washed',
    buyerName: 'Ahmad Fauzi',
    buyerInitial: 'A',
    orderId: 'FLJ-2026-019',
    score: 4,
    title: 'Kopi Priangan Berkualitas Tinggi',
    body: 'Keseragaman ukuran biji sangat baik, density tinggi memudahkan pengaturan curve roasting. Pelanggan kami di Bandung sangat menyukai varian ini.',
    status: 'published',
    createdAt: '2026-11-08T15:50:00Z',
    updatedAt: '2026-11-08T15:50:00Z',
    helpfulCount: 0,
  },
];

