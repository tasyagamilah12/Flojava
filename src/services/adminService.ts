import {
  VendorRecord,
  TransactionRecord,
  TransactionCategory,
} from '@/types/admin';
import { COMMISSION_RATE } from '@/utils/constants';

export interface AdminKpis {
  gmv: number;
  commission: number;
  paidOrders: number;
  activeVendors: number;
  pendingVendors: number;
  gmvChangePct: number | null;
}

export interface GmvSeriesPoint {
  label: string;
  value: number;
}

export interface CategoryShareItem {
  label: string;
  value: number;
  pct: number;
}

export interface TopVendorItem {
  vendor: VendorRecord;
  gmv: number;
}

const CATEGORY_LABELS: Record<TransactionCategory, string> = {
  coffee: 'Kopi & Cokelat',
  spices: 'Rempah Dapur',
  herbal: 'Herbal & Jamu',
  'essential-oil': 'Minyak Atsiri',
};

const SHORT_MONTHS_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function endOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

function getDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDayLabel(date: Date): string {
  return `${date.getDate()} ${SHORT_MONTHS_ID[date.getMonth()]}`;
}

function getWindowBounds(rangeDays: number, now: Date): {
  currentStart: Date;
  currentEnd: Date;
  prevStart: Date;
  prevEnd: Date;
} {
  const safeDays = Math.max(1, Math.floor(rangeDays));
  const currentEnd = endOfDay(now);
  const currentStart = startOfDay(now);
  currentStart.setDate(currentStart.getDate() - (safeDays - 1));

  const prevEnd = new Date(currentStart.getTime() - 1);
  const prevStart = startOfDay(prevEnd);
  prevStart.setDate(prevStart.getDate() - (safeDays - 1));

  return { currentStart, currentEnd, prevStart, prevEnd };
}

function isWithin(dateIso: string, start: Date, end: Date): boolean {
  const ts = new Date(dateIso).getTime();
  if (Number.isNaN(ts)) return false;
  return ts >= start.getTime() && ts <= end.getTime();
}

export function getKpis(
  tx: TransactionRecord[],
  vendors: VendorRecord[],
  rangeDays: number,
  now: Date = new Date()
): AdminKpis {
  const { currentStart, currentEnd, prevStart, prevEnd } = getWindowBounds(rangeDays, now);

  let gmv = 0;
  let paidOrders = 0;
  let prevGmv = 0;

  for (const item of tx) {
    if (item.status !== 'paid') continue;
    const roundedTotal = Math.round(item.total);

    if (isWithin(item.date, currentStart, currentEnd)) {
      gmv += roundedTotal;
      paidOrders += 1;
    } else if (isWithin(item.date, prevStart, prevEnd)) {
      prevGmv += roundedTotal;
    }
  }

  const commission = Math.round(gmv * COMMISSION_RATE);
  const activeVendors = vendors.filter((v) => v.status === 'approved').length;
  const pendingVendors = vendors.filter((v) => v.status === 'pending').length;

  const gmvChangePct =
    prevGmv <= 0
      ? null
      : Math.round(((gmv - prevGmv) / prevGmv) * 1000) / 10;

  return {
    gmv,
    commission,
    paidOrders,
    activeVendors,
    pendingVendors,
    gmvChangePct,
  };
}

export function getGmvSeries(
  tx: TransactionRecord[],
  rangeDays: number,
  now: Date = new Date()
): GmvSeriesPoint[] {
  const safeDays = Math.max(1, Math.floor(rangeDays));
  const { currentStart, currentEnd } = getWindowBounds(safeDays, now);

  const buckets = new Map<string, number>();
  const orderedDays: Date[] = [];

  for (let i = 0; i < safeDays; i += 1) {
    const day = new Date(currentStart);
    day.setDate(currentStart.getDate() + i);
    const key = getDateKey(day);
    buckets.set(key, 0);
    orderedDays.push(day);
  }

  for (const item of tx) {
    if (item.status !== 'paid') continue;
    if (!isWithin(item.date, currentStart, currentEnd)) continue;

    const d = new Date(item.date);
    const key = getDateKey(d);
    if (buckets.has(key)) {
      buckets.set(key, (buckets.get(key) ?? 0) + Math.round(item.total));
    }
  }

  return orderedDays.map((day) => ({
    label: formatDayLabel(day),
    value: buckets.get(getDateKey(day)) ?? 0,
  }));
}

export function getCategoryShare(
  tx: TransactionRecord[],
  rangeDays: number,
  now: Date = new Date()
): CategoryShareItem[] {
  const { currentStart, currentEnd } = getWindowBounds(rangeDays, now);

  const totals: Record<TransactionCategory, number> = {
    coffee: 0,
    spices: 0,
    herbal: 0,
    'essential-oil': 0,
  };

  let grandTotal = 0;

  for (const item of tx) {
    if (item.status !== 'paid') continue;
    if (!isWithin(item.date, currentStart, currentEnd)) continue;

    const roundedTotal = Math.round(item.total);
    totals[item.category] = (totals[item.category] ?? 0) + roundedTotal;
    grandTotal += roundedTotal;
  }

  const categories: TransactionCategory[] = ['coffee', 'spices', 'herbal', 'essential-oil'];

  return categories
    .map((cat) => {
      const value = totals[cat];
      const pct = grandTotal > 0 ? Math.round((value / grandTotal) * 1000) / 10 : 0;
      return {
        label: CATEGORY_LABELS[cat],
        value,
        pct,
      };
    })
    .sort((a, b) => b.value - a.value);
}

export function getTopVendors(
  tx: TransactionRecord[],
  vendors: VendorRecord[],
  rangeDays: number,
  n: number,
  now: Date = new Date()
): TopVendorItem[] {
  const { currentStart, currentEnd } = getWindowBounds(rangeDays, now);
  const gmvByVendor = new Map<string, number>();

  for (const item of tx) {
    if (item.status !== 'paid') continue;
    if (!isWithin(item.date, currentStart, currentEnd)) continue;

    gmvByVendor.set(
      item.vendorId,
      (gmvByVendor.get(item.vendorId) ?? 0) + Math.round(item.total)
    );
  }

  return vendors
    .map((vendor) => ({
      vendor,
      gmv: gmvByVendor.get(vendor.id) ?? 0,
    }))
    .filter((entry) => entry.gmv > 0)
    .sort((a, b) => b.gmv - a.gmv)
    .slice(0, Math.max(0, n));
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes('"') || str.includes(',') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function toCsv(transactions: TransactionRecord[]): string {
  const headers = ['ID Transaksi', 'Tanggal', 'ID Vendor', 'Kategori', 'Total (IDR)', 'Status'];
  const rows = transactions.map((t) => [
    escapeCsvCell(t.id),
    escapeCsvCell(t.date),
    escapeCsvCell(t.vendorId),
    escapeCsvCell(CATEGORY_LABELS[t.category]),
    escapeCsvCell(Math.round(t.total)),
    escapeCsvCell(t.status),
  ]);

  const csvBody = [headers.map(escapeCsvCell).join(','), ...rows.map((r) => r.join(','))].join(
    '\r\n'
  );

  // UTF-8 BOM so Microsoft Excel opens Indonesian characters cleanly
  return `\uFEFF${csvBody}`;
}
