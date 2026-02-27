import type { FC, ReactNode } from 'react';

interface Props {
  label: string;
  valueA: ReactNode;
  valueB: ReactNode;
  labelA: string;
  labelB: string;
  winnerSide?: 'A' | 'B' | 'tie' | null;
  note?: string;
}

export const MetricCard: FC<Props> = ({
  label,
  valueA,
  valueB,
  labelA,
  labelB,
  winnerSide,
  note,
}) => {
  return (
    <div className="metric-card">
      <div className="metric-card__label">{label}</div>
      <div className="metric-card__values">
        <div
          className={`metric-card__value metric-card__value--a ${winnerSide === 'A' ? 'metric-card__value--winner' : ''}`}
        >
          <span className="metric-card__scenario-tag">{labelA}</span>
          <span className="metric-card__number">{valueA}</span>
        </div>
        <div
          className={`metric-card__value metric-card__value--b ${winnerSide === 'B' ? 'metric-card__value--winner' : ''}`}
        >
          <span className="metric-card__scenario-tag">{labelB}</span>
          <span className="metric-card__number">{valueB}</span>
        </div>
      </div>
      {note && <p className="metric-card__note">{note}</p>}
    </div>
  );
};
