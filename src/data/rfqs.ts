import { RFQ } from '@/types/rfq';

export const mockRFQs: RFQ[] = [
  // RFQ #001: status 'pending' — buyer wants 500kg Arabica Gayo at Rp110.000/kg
  {
    id: 'rfq-001',
    productId: 'prod-001',
    productName: 'Arabica Gayo Single Origin Grade 1',
    buyerName: 'Kala Cerita Roastery (Jakarta Selatan)',
    sellerName: 'Koperasi Petani Gayo Lestari',
    requestedKg: 500,
    offeredPricePerKg: 110000,
    status: 'pending',
    notes: 'Kebutuhan supply reguler bulanan espresso blend Q4. Pengiriman diharapkan menggunakan pallet kayu thermo-treated.',
    requestedAt: '2026-10-02T09:30:00Z',
    updatedAt: '2026-10-02T09:30:00Z',
    sampleRequested: true,
  },

  // RFQ #002: status 'counter' — seller countered at Rp118.000/kg, waiting buyer
  {
    id: 'rfq-002',
    productId: 'prod-004',
    productName: 'Java Preanger Specialty Washed Gunung Tilu',
    buyerName: 'Monogram Coffee Lab (Surabaya)',
    sellerName: 'Kelompok Tani Giri Tilu Pangalengan',
    requestedKg: 300,
    offeredPricePerKg: 112000,
    counterPricePerKg: 118000,
    status: 'counter',
    notes: 'Penawaran awal Rp 112.000/kg. Penjual memberikan counter Rp 118.000/kg dengan bonus grain-pro packaging double layer dan free cupping report lot 2026.',
    requestedAt: '2026-10-01T14:15:00Z',
    updatedAt: '2026-10-03T11:45:00Z',
    sampleRequested: false,
  },

  // RFQ #003: status 'accepted' — deal at Rp105.000/kg for 1 ton Toraja Robusta
  {
    id: 'rfq-003',
    productId: 'prod-002',
    productName: 'Toraja Robusta Sapan Minanga Fine Selection',
    buyerName: 'PT Mandiri Pangan Berkah (Semarang)',
    sellerName: 'Koperasi Tani Sa’dan Sapan Toraja',
    requestedKg: 1000,
    offeredPricePerKg: 100000,
    counterPricePerKg: 105000,
    finalPricePerKg: 105000,
    status: 'accepted',
    notes: 'Negosiasi disepakati pada harga final Rp 105.000/kg untuk volume 1.000 kg (1 Ton). Termasuk sertifikasi uji lab bebas residu.',
    requestedAt: '2026-09-28T08:00:00Z',
    updatedAt: '2026-10-01T16:20:00Z',
    sampleRequested: true,
  },
];
