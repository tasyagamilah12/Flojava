import { RFQStatus } from '@/types/rfq';
import { TieredPricing } from '@/types/product';

/**
 * Format number to Indonesian Rupiah standard (e.g. "Rp 89.000")
 */
export function formatPrice(amount: number): string {
  const rounded = Math.round(amount);
  return `Rp ${rounded.toLocaleString('id-ID')}`;
}

/**
 * Format price compactly for badges or cards (e.g. "Rp 89 rb", "Rp 1,2 jt")
 */
export function formatPriceCompact(amount: number): string {
  if (amount >= 1_000_000_000) {
    const val = (amount / 1_000_000_000).toLocaleString('id-ID', {
      maximumFractionDigits: 1,
    });
    return `Rp ${val} M`;
  }
  if (amount >= 1_000_000) {
    const val = (amount / 1_000_000).toLocaleString('id-ID', {
      maximumFractionDigits: 1,
    });
    return `Rp ${val} jt`;
  }
  if (amount >= 1_000) {
    const val = (amount / 1_000).toLocaleString('id-ID', {
      maximumFractionDigits: 0,
    });
    return `Rp ${val} rb`;
  }
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

/**
 * Format weight into kilograms or grams (e.g. "500 kg" or "250 g")
 */
export function formatWeight(kg: number): string {
  if (kg <= 0) return '0 kg';
  if (kg < 1) {
    return `${Math.round(kg * 1000)} g`;
  }
  return `${kg.toLocaleString('id-ID')} kg`;
}

/**
 * Calculate discount percentage from original and discounted price
 */
export function calcDiscountPercent(original: number, discounted: number): number {
  if (!original || original <= 0 || discounted >= original) return 0;
  return Math.round(((original - discounted) / original) * 100);
}

/**
 * Format RFQ status with human-readable Indonesian label and Tailwind color classes
 */
export function formatRFQStatus(status: RFQStatus): {
  label: string;
  color: string;
  bg: string;
  border: string;
} {
  switch (status) {
    case 'pending':
      return {
        label: 'Menunggu Respon Penjual',
        color: 'text-amber-800',
        bg: 'bg-amber-50',
        border: 'border-amber-200',
      };
    case 'counter':
      return {
        label: 'Counter Offer Penjual',
        color: 'text-blue-800',
        bg: 'bg-blue-50',
        border: 'border-blue-200',
      };
    case 'accepted':
      return {
        label: 'Disepakati (Siap Kontrak)',
        color: 'text-emerald-800',
        bg: 'bg-emerald-50',
        border: 'border-emerald-200',
      };
    case 'rejected':
      return {
        label: 'Penawaran Ditolak',
        color: 'text-rose-800',
        bg: 'bg-rose-50',
        border: 'border-rose-200',
      };
    case 'contract':
      return {
        label: 'Kontrak Terbit',
        color: 'text-primary',
        bg: 'bg-[#F7F3EE]',
        border: 'border-[#E6DFD3]',
      };
  }
}

const INDONESIAN_MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

/**
 * Format ISO date string into Indonesian format (e.g. "3 Oktober 2026, 14:30 WIB")
 */
export function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;

    const day = d.getDate();
    const month = INDONESIAN_MONTHS[d.getMonth()];
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');

    return `${day} ${month} ${year}, ${hours}:${minutes} WIB`;
  } catch {
    return iso;
  }
}

/**
 * Calculate the correct price per kg according to tiered volume brackets
 */
export function calcTieredPrice(tieredPricing: TieredPricing[], kg: number): number {
  if (!tieredPricing || tieredPricing.length === 0) return 0;

  // Find matching tier
  const match = tieredPricing.find(
    (tier) => kg >= tier.minKg && (tier.maxKg === null || kg <= tier.maxKg)
  );

  if (match) {
    return match.pricePerKg;
  }

  // If quantity is less than the lowest tier, return the first tier's price
  if (kg < tieredPricing[0].minKg) {
    return tieredPricing[0].pricePerKg;
  }

  // If quantity is higher than all defined tiers, return the highest tier's price
  return tieredPricing[tieredPricing.length - 1].pricePerKg;
}
