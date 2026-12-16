'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { GmvSeriesPoint } from '@/services/adminService';
import { formatPrice, formatPriceCompact } from '@/utils/formatters';

export interface BarChartProps {
  data: GmvSeriesPoint[];
  title?: string;
}

const SVG_WIDTH = 720;
const SVG_HEIGHT = 270;
const PAD_LEFT = 76;
const PAD_RIGHT = 20;
const PAD_TOP = 28;
const PAD_BOTTOM = 38;
const CHART_WIDTH = SVG_WIDTH - PAD_LEFT - PAD_RIGHT;
const CHART_HEIGHT = SVG_HEIGHT - PAD_TOP - PAD_BOTTOM;

export function BarChart({ data, title = 'Grafik GMV Harian' }: BarChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const { maxVal, ticks, totalGmv, peakPoint } = useMemo(() => {
    const highest = data.reduce((max, item) => (item.value > max ? item.value : max), 0);
    const roundedMax = highest > 0 ? Math.ceil(highest / 100000) * 100000 : 100000;
    const tickValues = [
      0,
      Math.round(roundedMax / 3),
      Math.round((roundedMax * 2) / 3),
      roundedMax,
    ];
    const sum = data.reduce((acc, item) => acc + item.value, 0);
    const peak = data.reduce<GmvSeriesPoint | null>(
      (best, item) => (!best || item.value > best.value ? item : best),
      null
    );
    return { maxVal: roundedMax, ticks: tickValues, totalGmv: sum, peakPoint: peak };
  }, [data]);

  const handleLeave = useCallback(() => {
    setActiveIndex(null);
  }, []);

  if (data.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center rounded-2xl border border-dashed border-border bg-cream/30 text-xs text-muted">
        Belum ada data transaksi untuk rentang waktu ini.
      </div>
    );
  }

  const slotWidth = CHART_WIDTH / data.length;
  const barWidth = Math.max(8, Math.min(36, slotWidth * 0.62));
  const labelStep = data.length > 14 ? 5 : data.length > 8 ? 2 : 1;

  const ariaSummary = peakPoint && peakPoint.value > 0
    ? `${title}. Total GMV ${formatPrice(totalGmv)}. Puncak harian pada ${peakPoint.label} sebesar ${formatPrice(peakPoint.value)}.`
    : `${title}. Total GMV Rp 0.`;

  const activePoint = activeIndex !== null ? data[activeIndex] : null;
  const activeBarCenterX =
    activeIndex !== null ? PAD_LEFT + activeIndex * slotWidth + slotWidth / 2 : 0;
  const tooltipX = Math.max(
    PAD_LEFT,
    Math.min(SVG_WIDTH - PAD_RIGHT - 150, activeBarCenterX - 75)
  );
  const activeBarHeight =
    activePoint && maxVal > 0 ? (activePoint.value / maxVal) * CHART_HEIGHT : 0;
  const tooltipY = Math.max(4, PAD_TOP + CHART_HEIGHT - activeBarHeight - 44);

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
        role="img"
        aria-label={ariaSummary}
        className="w-full h-auto overflow-visible select-none"
        onMouseLeave={handleLeave}
      >
        {/* Y-Axis Gridlines & 4 Ticks */}
        {ticks.map((tickVal, idx) => {
          const ratio = maxVal > 0 ? tickVal / maxVal : 0;
          const yPos = PAD_TOP + CHART_HEIGHT - ratio * CHART_HEIGHT;
          return (
            <g key={`tick-${idx}`}>
              <line
                x1={PAD_LEFT}
                y1={yPos}
                x2={SVG_WIDTH - PAD_RIGHT}
                y2={yPos}
                stroke="#E6DFD3"
                strokeWidth={1}
                strokeDasharray={idx === 0 ? undefined : '4 4'}
              />
              <text
                x={PAD_LEFT - 10}
                y={yPos + 4}
                textAnchor="end"
                className="fill-[#8A7668] text-[10px] font-mono"
              >
                {formatPriceCompact(tickVal)}
              </text>
            </g>
          );
        })}

        {/* Bars */}
        {data.map((point, idx) => {
          const barHeight = maxVal > 0 ? (point.value / maxVal) * CHART_HEIGHT : 0;
          const x = PAD_LEFT + idx * slotWidth + (slotWidth - barWidth) / 2;
          const y = PAD_TOP + CHART_HEIGHT - barHeight;
          const isMax = peakPoint !== null && peakPoint.value > 0 && point.value === peakPoint.value;
          const isHovered = activeIndex === idx;

          const fill = isMax
            ? isHovered
              ? '#8C6239'
              : '#C67B3A'
            : isHovered
            ? '#8C6239'
            : '#1B3B2B';

          const showXLabel = idx % labelStep === 0 || idx === data.length - 1;

          return (
            <g key={point.label}>
              {/* Invisible hit area for easier hover & keyboard focus */}
              <rect
                x={PAD_LEFT + idx * slotWidth}
                y={PAD_TOP}
                width={slotWidth}
                height={CHART_HEIGHT}
                fill="transparent"
                tabIndex={0}
                role="button"
                aria-label={`${point.label}: ${formatPrice(point.value)}`}
                onMouseEnter={() => setActiveIndex(idx)}
                onFocus={() => setActiveIndex(idx)}
                onBlur={handleLeave}
                className="cursor-pointer focus:outline-none"
              />

              {/* Visual Bar */}
              <rect
                x={x}
                y={barHeight > 0 ? y : PAD_TOP + CHART_HEIGHT - 2}
                width={barWidth}
                height={barHeight > 0 ? barHeight : 2}
                rx={4}
                fill={barHeight > 0 ? fill : '#E8DDD3'}
                className="pointer-events-none transition-colors duration-150"
              />

              {/* X-Axis Label */}
              {showXLabel && (
                <text
                  x={PAD_LEFT + idx * slotWidth + slotWidth / 2}
                  y={SVG_HEIGHT - 12}
                  textAnchor="middle"
                  className="fill-[#8A7668] text-[10px] font-mono"
                >
                  {point.label}
                </text>
              )}
            </g>
          );
        })}

        {/* Hover / Focus SVG Tooltip */}
        {activePoint && (
          <g transform={`translate(${tooltipX}, ${tooltipY})`} className="pointer-events-none">
            <rect
              x={0}
              y={0}
              width={150}
              height={38}
              rx={8}
              fill="#1C1008"
              stroke="#C67B3A"
              strokeWidth={1}
            />
            <text x={10} y={15} className="fill-[#E8DDD3] text-[10px] font-medium">
              {activePoint.label}
            </text>
            <text x={10} y={30} className="fill-white text-[11px] font-bold font-mono">
              {formatPrice(activePoint.value)}
            </text>
          </g>
        )}
      </svg>

      {/* Screen-reader accessible data table */}
      <table className="sr-only">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">Tanggal</th>
            <th scope="col">GMV</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.label}>
              <td>{row.label}</td>
              <td>{formatPrice(row.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
