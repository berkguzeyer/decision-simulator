import type { FC } from 'react';

export interface RadarAxis {
  key: string;
  label: string;
}

export interface RadarSeries {
  label: string;
  color: string;
  values: Record<string, number>; // key → 0..1
}

interface Props {
  axes: RadarAxis[];
  series: RadarSeries[];
  size?: number;
}

function polarToCartesian(
  cx: number,
  cy: number,
  r: number,
  angleRad: number
): [number, number] {
  return [cx + r * Math.sin(angleRad), cy - r * Math.cos(angleRad)];
}

function buildPolygonPoints(
  cx: number,
  cy: number,
  radius: number,
  values: number[],
  axes: RadarAxis[]
): string {
  return values
    .map((v, i) => {
      const angle = (2 * Math.PI * i) / axes.length;
      const [x, y] = polarToCartesian(cx, cy, v * radius, angle);
      return `${x},${y}`;
    })
    .join(' ');
}

const GRID_LEVELS = [0.25, 0.5, 0.75, 1.0];

export const RadarChart: FC<Props> = ({ axes, series, size = 320 }) => {
  const cx = size / 2;
  const cy = size / 2;
  const radius = (size / 2) * 0.72;
  const labelRadius = (size / 2) * 0.88;
  const n = axes.length;

  const gridPolygons = GRID_LEVELS.map((level) => {
    const pts = axes
      .map((_, i) => {
        const angle = (2 * Math.PI * i) / n;
        const [x, y] = polarToCartesian(cx, cy, level * radius, angle);
        return `${x},${y}`;
      })
      .join(' ');
    return { pts, level };
  });

  const spokes = axes.map((_, i) => {
    const angle = (2 * Math.PI * i) / n;
    const [x, y] = polarToCartesian(cx, cy, radius, angle);
    return { x, y };
  });

  return (
    <div className="radar-chart-container">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        width={size}
        height={size}
        className="radar-chart"
        aria-label="Radar comparison chart"
      >
        {/* Grid rings */}
        {gridPolygons.map(({ pts, level }) => (
          <polygon
            key={level}
            points={pts}
            fill="none"
            stroke="var(--color-border)"
            strokeWidth="1"
            strokeDasharray={level < 1 ? '3,3' : '0'}
            opacity={level < 1 ? 0.5 : 0.9}
          />
        ))}

        {/* Grid level labels */}
        {GRID_LEVELS.map((level) => (
          <text
            key={`lbl-${level}`}
            x={cx + 4}
            y={cy - level * radius + 4}
            fontSize="9"
            fill="var(--color-text-muted)"
          >
            {(level * 100).toFixed(0)}
          </text>
        ))}

        {/* Spokes */}
        {spokes.map((pt, i) => (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={pt.x}
            y2={pt.y}
            stroke="var(--color-border)"
            strokeWidth="1"
            opacity="0.6"
          />
        ))}

        {/* Data series */}
        {series.map((s) => {
          const values = axes.map((ax) => s.values[ax.key] ?? 0);
          const pts = buildPolygonPoints(cx, cy, radius, values, axes);
          return (
            <polygon
              key={s.label}
              points={pts}
              fill={s.color}
              fillOpacity="0.18"
              stroke={s.color}
              strokeWidth="2"
              strokeLinejoin="round"
            />
          );
        })}

        {/* Data points */}
        {series.map((s) =>
          axes.map((ax, i) => {
            const v = s.values[ax.key] ?? 0;
            const angle = (2 * Math.PI * i) / n;
            const [x, y] = polarToCartesian(cx, cy, v * radius, angle);
            return (
              <circle
                key={`${s.label}-${ax.key}`}
                cx={x}
                cy={y}
                r={3.5}
                fill={s.color}
                stroke="var(--color-surface)"
                strokeWidth="1.5"
              />
            );
          })
        )}

        {/* Axis labels */}
        {axes.map((ax, i) => {
          const angle = (2 * Math.PI * i) / n;
          const [x, y] = polarToCartesian(cx, cy, labelRadius, angle);
          const anchorX = x < cx - 10 ? 'end' : x > cx + 10 ? 'start' : 'middle';
          const dy = y < cy - 10 ? '-0.4em' : y > cy + 10 ? '1em' : '0.35em';
          return (
            <text
              key={ax.key}
              x={x}
              y={y}
              textAnchor={anchorX}
              dy={dy}
              fontSize="11"
              fontWeight="600"
              fill="var(--color-text)"
            >
              {ax.label}
            </text>
          );
        })}
      </svg>

      {/* Legend */}
      <div className="radar-chart__legend">
        {series.map((s) => (
          <div key={s.label} className="radar-chart__legend-item">
            <span
              className="radar-chart__legend-dot"
              style={{ background: s.color }}
            />
            <span>{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
