import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  getKpis,
  getGmvSeries,
  getCategoryShare,
  getTopVendors,
  toCsv,
} from './adminService';
import { TransactionRecord, VendorRecord } from '@/types/admin';
import { COMMISSION_RATE } from '@/utils/constants';

const FIXED_NOW = new Date('2026-12-15T12:00:00.000Z');

function isoDaysBefore(days: number): string {
  const d = new Date(FIXED_NOW);
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

const SAMPLE_VENDORS: VendorRecord[] = [
  {
    id: 'ven-1',
    businessName: 'Koperasi Gayo',
    ownerName: 'Hendra',
    city: 'Aceh',
    status: 'approved',
    productCount: 3,
    totalSales: 1000000,
    documents: [{ type: 'KTP', provided: true }, { type: 'NIB', provided: true }, { type: 'NPWP', provided: true }],
    submittedAt: isoDaysBefore(20),
  },
  {
    id: 'ven-2',
    businessName: 'CV Rempah',
    ownerName: 'Siti',
    city: 'Maluku',
    status: 'pending',
    productCount: 0,
    totalSales: 0,
    documents: [{ type: 'KTP', provided: true }, { type: 'NIB', provided: false }, { type: 'NPWP', provided: true }],
    submittedAt: isoDaysBefore(2),
  },
];

describe('adminService', () => {
  it('returns zero KPIs and null trend when there are zero transactions', () => {
    const kpis = getKpis([], SAMPLE_VENDORS, 7, FIXED_NOW);
    assert.equal(kpis.gmv, 0);
    assert.equal(kpis.commission, 0);
    assert.equal(kpis.paidOrders, 0);
    assert.equal(kpis.activeVendors, 1);
    assert.equal(kpis.pendingVendors, 1);
    assert.equal(kpis.gmvChangePct, null);
  });

  it('counts only paid transactions and computes exact 5% commission', () => {
    const tx: TransactionRecord[] = [
      { id: 't1', date: isoDaysBefore(0), vendorId: 'ven-1', category: 'coffee', total: 1000000, status: 'paid' },
      { id: 't2', date: isoDaysBefore(1), vendorId: 'ven-1', category: 'coffee', total: 500000, status: 'pending' },
      { id: 't3', date: isoDaysBefore(2), vendorId: 'ven-1', category: 'spices', total: 750000, status: 'failed' },
      { id: 't4', date: isoDaysBefore(3), vendorId: 'ven-1', category: 'herbal', total: 200000, status: 'paid' },
    ];

    const kpis = getKpis(tx, SAMPLE_VENDORS, 7, FIXED_NOW);
    assert.equal(kpis.gmv, 1200000);
    assert.equal(kpis.paidOrders, 2);
    assert.equal(kpis.commission, Math.round(1200000 * COMMISSION_RATE));
    assert.equal(kpis.commission, 60000);
    assert.equal(kpis.gmvChangePct, null);
  });

  it('calculates gmvChangePct accurately when previous period has paid transactions', () => {
    const tx: TransactionRecord[] = [
      // Current 7d window (days 0..6)
      { id: 't1', date: isoDaysBefore(1), vendorId: 'ven-1', category: 'coffee', total: 1500000, status: 'paid' },
      // Previous 7d window (days 7..13)
      { id: 't2', date: isoDaysBefore(8), vendorId: 'ven-1', category: 'coffee', total: 1000000, status: 'paid' },
    ];

    const kpis = getKpis(tx, SAMPLE_VENDORS, 7, FIXED_NOW);
    assert.equal(kpis.gmv, 1500000);
    assert.equal(kpis.gmvChangePct, 50);
  });

  it('zero-fills days without paid sales in getGmvSeries', () => {
    const tx: TransactionRecord[] = [
      { id: 't1', date: isoDaysBefore(0), vendorId: 'ven-1', category: 'coffee', total: 400000, status: 'paid' },
      { id: 't2', date: isoDaysBefore(2), vendorId: 'ven-1', category: 'coffee', total: 300000, status: 'pending' },
      { id: 't3', date: isoDaysBefore(5), vendorId: 'ven-1', category: 'spices', total: 600000, status: 'paid' },
    ];

    const series = getGmvSeries(tx, 7, FIXED_NOW);
    assert.equal(series.length, 7);
    const totalInSeries = series.reduce((acc, p) => acc + p.value, 0);
    assert.equal(totalInSeries, 1000000);
    assert.equal(series.filter((p) => p.value === 0).length, 5);
  });

  it('computes category share percentages summing to ~100% for paid transactions', () => {
    const tx: TransactionRecord[] = [
      { id: 't1', date: isoDaysBefore(0), vendorId: 'ven-1', category: 'coffee', total: 600000, status: 'paid' },
      { id: 't2', date: isoDaysBefore(1), vendorId: 'ven-1', category: 'spices', total: 400000, status: 'paid' },
      { id: 't3', date: isoDaysBefore(1), vendorId: 'ven-1', category: 'herbal', total: 500000, status: 'failed' },
    ];

    const share = getCategoryShare(tx, 7, FIXED_NOW);
    assert.equal(share[0].label, 'Kopi & Cokelat');
    assert.equal(share[0].pct, 60);
    assert.equal(share[1].label, 'Rempah Dapur');
    assert.equal(share[1].pct, 40);
  });

  it('ranks top vendors by paid GMV and formats CSV with UTF-8 BOM', () => {
    const tx: TransactionRecord[] = [
      { id: 't1', date: isoDaysBefore(1), vendorId: 'ven-1', category: 'coffee', total: 500000, status: 'paid' },
    ];
    const top = getTopVendors(tx, SAMPLE_VENDORS, 7, 5, FIXED_NOW);
    assert.equal(top.length, 1);
    assert.equal(top[0].vendor.id, 'ven-1');
    assert.equal(top[0].gmv, 500000);

    const csv = toCsv(tx);
    assert.ok(csv.startsWith('\uFEFF'));
    assert.ok(csv.includes('ID Transaksi'));
    assert.ok(csv.includes('500000'));
  });
});
