import type { FC } from 'react';
import { formatCurrency } from '../../utils/formatting';

export interface LineSeries {
  label: string;
  color: string;
  data: number[];
}

interface Props {
  series: LineSeries[];
  xLabels: string[];
  yLabel?: string;
  width?: number;
  height?: number;
  formatY?: (v: number) => string;
  /** Optional percentile band to render behind the main line */
  bands?: {
    label: string;
    color: string;
    p10: number[];
    p90: number[];
  }[];
}

const PADDING = { top: 20, right: 24, bottom: 48, left: 72 };

export const LineChart: FC<Props> = ({
  series,
  xLabels,
  yLabel,
  width = 560,
  height = 280,
  formatY = (v) => formatCurrency(v, true),
  bands = [],
}) => {
  const allValues = series.flatMap((s) => s.data);
  const bandValues = bands.flatMap((b) => [...b.p10, ...b.p90]);
  const allCombined = [...allValues, ...bandValues];

  const minVal = Math.min(...allCombined, 0);
  const maxVal = Math.max(...allCombined, 1);

  const plotW = width - PADDING.left - PADDING.right;
  const plotH = height - PADDING.top - PADDING.bottom;

  const xScale = (i: number) =>
    PADDING.left + (i / Math.max(xLabels.length - 1, 1)) * plotW;
  const yScale = (v: number) =>
    PADDING.top + plotH - ((v - minVal) / (maxVal - minVal)) * plotH;

  const buildPath = (data: number[]): string =>
    data
      .map((v, i) => `${i === 0 ? 'M' : 'L'}${xScale(i).toFixed(1)},${yScale(v).toFixed(1)}`)
      .join(' ');

  const buildArea = (p10: number[], p90: number[]): string => {
    const top = p90.map((v, i) => `${i === 0 ? 'M' : 'L'}${xScale(i).toFixed(1)},${yScale(v).toFixed(1)}`).join(' ');
    const bottom = [...p10].reverse().map((v, i, arr) => {
      const idx = arr.length - 1 - i;
      return `L${xScale(idx).toFixed(1)},${yScale(v).toFixed(1)}`;
    }).join(' ');
    return `${top} ${bottom} Z`;
  };

  // Y-axis tick count
  const Y_TICKS = 5;
  const yTicks = Array.from({ length: Y_TICKS }, (_, i) => {
    const v = minVal + ((maxVal - minVal) * i) / (Y_TICKS - 1);
    return { v, y: yScale(v) };
  });

  // X-axis: show every Nth label to avoid crowding
  const xStep = Math.ceil(xLabels.length / 8);
  const xTicks = xLabels
    .map((label, i) => ({ label, i }))
    .filter(({ i }) => i % xStep === 0 || i === xLabels.length - 1);

  return (
    <div className="line-chart-container">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        height={height}
        className="line-chart"
        aria-label="Net worth projection chart"
      >
        {/* Grid lines */}
        {yTicks.map(({ v, y }) => (
          <line
            key={v}
            x1={PADDING.left}
            y1={y}
            x2={width - PADDING.right}
            y2={y}
            stroke="var(--color-border)"
            strokeWidth="1"
            strokeDasharray="4,4"
            opacity="0.5"
          />
        ))}

        {/* Y-axis labels */}
        {yTicks.map(({ v, y }) => (
          <text
            key={`yl-${v}`}
            x={PADDING.left - 8}
            y={y}
            textAnchor="end"
            dominantBaseline="middle"
            fontSize="10"
            fill="var(--color-text-muted)"
          >
            {formatY(v)}
          </text>
        ))}

        {/* Y-axis label */}
        {yLabel && (
          <text
            x={14}
            y={PADDING.top + plotH / 2}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="10"
            fill="var(--color-text-muted)"
            transform={`rotate(-90, 14, ${PADDING.top + plotH / 2})`}
          >
            {yLabel}
          </text>
        )}

        {/* X-axis labels */}
        {xTicks.map(({ label, i }) => (
          <text
            key={`xl-${i}`}
            x={xScale(i)}
            y={height - PADDING.bottom + 16}
            textAnchor="middle"
            fontSize="10"
            fill="var(--color-text-muted)"
          >
            {label}
          </text>
        ))}

        {/* X-axis baseline */}
        <line
          x1={PADDING.left}
          y1={height - PADDING.bottom}
          x2={width - PADDING.right}
          y2={height - PADDING.bottom}
          stroke="var(--color-border)"
          strokeWidth="1"
        />

        {/* Percentile bands */}
        {bands.map((band) => (
          <path
            key={`band-${band.label}`}
            d={buildArea(band.p10, band.p90)}
            fill={band.color}
            fillOpacity="0.12"
            stroke="none"
          />
        ))}

        {/* Data lines */}
        {series.map((s) => (
          <path
            key={s.label}
            d={buildPath(s.data)}
            fill="none"
            stroke={s.color}
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ))}

        {/* Terminal dots */}
        {series.map((s) => {
          const lastVal = s.data[s.data.length - 1];
          if (lastVal === undefined) return null;
          return (
            <circle
              key={`dot-${s.label}`}
              cx={xScale(s.data.length - 1)}
              cy={yScale(lastVal)}
              r={4}
              fill={s.color}
              stroke="var(--color-surface)"
              strokeWidth="2"
            />
          );
        })}
      </svg>

      {/* Legend */}
      <div className="line-chart__legend">
        {series.map((s) => (
          <div key={s.label} className="line-chart__legend-item">
            <span
              className="line-chart__legend-dash"
              style={{ background: s.color }}
            />
            <span>{s.label}</span>
          </div>
        ))}
        {bands.map((b) => (
          <div key={`band-legend-${b.label}`} className="line-chart__legend-item">
            <span
              className="line-chart__legend-band"
              style={{ background: b.color }}
            />
            <span>{b.label} (P10–P90)</span>
          </div>
        ))}
      </div>
    </div>
  );
};
