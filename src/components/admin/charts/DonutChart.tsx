'use client';

import React, { useMemo } from 'react';
import { CategoryShareItem } from '@/services/adminService';
import { formatPrice, formatPriceCompact } from '@/utils/formatters';

export interface DonutChartProps {
  data: CategoryShareItem[];
  title?: string;
}

const PALETTE = ['#1C1008', '#8C6239', '#C67B3A', '#1B3B2B', '#E8DDD3'];
const PALETTE_BG_CLASSES = [
  'bg-espresso text-white',
  'bg-secondary text-white',
  'bg-caramel text-white',
  'bg-primary text-white',
  'bg-steam text-espresso',
];
const MARKERS = ['A', 'B', 'C', 'D', 'E'];

const RADIUS = 74;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

interface SegmentComputed {
  label: string;
  value: number;
  pct: number;
  color: string;
  bgClass: string;
  marker: string;
  dashLength: number;
  dashOffset: number;
}

export function DonutChart({ data, title = 'Sebaran GMV per Kategori' }: DonutChartProps) {
  const { total, segments } = useMemo(() => {
    const sum = data.reduce((acc, item) => acc + item.value, 0);
    let cumulative = 0;

    const computed: SegmentComputed[] = data.map((item, idx) => {
      const ratio = sum > 0 ? item.value / sum : 0;
      const dashLength = ratio * CIRCUMFERENCE;
      const dashOffset = -cumulative;
      cumulative += dashLength;

      return {
        label: item.label,
        value: item.value,
        pct: item.pct,
        color: PALETTE[idx % PALETTE.length],
        bgClass: PALETTE_BG_CLASSES[idx % PALETTE_BG_CLASSES.length],
        marker: MARKERS[idx % MARKERS.length],
        dashLength,
        dashOffset,
      };
    });

    return { total: sum, segments: computed };
  }, [data]);

  const ariaSummary =
    total > 0
      ? `${title}. Total ${formatPrice(total)}. ${segments
          .map((s) => `${s.label} ${s.pct}%`)
          .join(', ')}.`
      : `${title}. Belum ada transaksi terbayar.`;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      {/* SVG Donut */}
      <div className="relative w-44 h-44 shrink-0">
        <svg
          viewBox="0 0 200 200"
          role="img"
          aria-label={ariaSummary}
          className="w-full h-full"
        >
          {/* Base Ring */}
          <circle
            cx={100}
            cy={100}
            r={RADIUS}
            fill="none"
            stroke="#E8DDD3"
            strokeWidth={24}
          />

          {/* Segments rotated so 0 starts at 12 o'clock */}
          {total > 0 && (
            <g transform="rotate(-90 100 100)">
              {segments.map((seg) =>
                seg.dashLength > 0 ? (
                  <circle
                    key={seg.label}
                    cx={100}
                    cy={100}
                    r={RADIUS}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={24}
                    strokeDasharray={`${seg.dashLength} ${CIRCUMFERENCE}`}
                    strokeDashoffset={seg.dashOffset}
                  />
                ) : null
              )}
            </g>
          )}

          {/* Center Summary */}
          <text
            x={100}
            y={94}
            textAnchor="middle"
            className="fill-[#8A7668] text-[10px] font-semibold uppercase tracking-wider"
          >
            Total GMV
          </text>
          <text
            x={100}
            y={114}
            textAnchor="middle"
            className="fill-[#1B3B2B] text-sm font-bold font-mono"
          >
            {formatPriceCompact(total)}
          </text>
        </svg>
      </div>

      {/* Legend (uses distinct letter markers + percentage in addition to color) */}
      <div className="flex-1 w-full space-y-2.5 min-w-0">
        {segments.map((seg) => (
          <div
            key={seg.label}
            className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-cream/30 px-3 py-2 text-xs"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-bold ${seg.bgClass}`}
                aria-hidden="true"
              >
                {seg.marker}
              </span>
              <span className="font-semibold text-text-dark truncate">{seg.label}</span>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <span className="font-mono text-[11px] text-muted hidden sm:inline">
                {formatPriceCompact(seg.value)}
              </span>
              <span className="rounded-full bg-white border border-border px-2 py-0.5 font-mono text-[11px] font-bold text-primary">
                {seg.pct}%
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Screen-reader accessible data table */}
      <table className="sr-only">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">Kategori</th>
            <th scope="col">Nilai GMV</th>
            <th scope="col">Persentase</th>
          </tr>
        </thead>
        <tbody>
          {segments.map((seg) => (
            <tr key={seg.label}>
              <td>{seg.label}</td>
              <td>{formatPrice(seg.value)}</td>
              <td>{seg.pct}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
