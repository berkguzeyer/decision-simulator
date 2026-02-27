import type { FC } from 'react';
import type { ComparisonResult } from '../../models/SimulationResult';

interface Props {
  comparison: ComparisonResult;
  labelA: string;
  labelB: string;
}

const WINNER_LABELS: Record<'A' | 'B' | 'tie', (a: string, b: string) => string> = {
  A: (a) => a,
  B: (_, b) => b,
  tie: () => 'Tie',
};

interface CategoryRow {
  key: keyof ComparisonResult['winner'];
  label: string;
}

const CATEGORY_ROWS: CategoryRow[] = [
  { key: 'financial', label: 'Financial' },
  { key: 'stressReduction', label: 'Stress' },
  { key: 'timeFreedom', label: 'Time Freedom' },
  { key: 'careerTrajectory', label: 'Career' },
  { key: 'stability', label: 'Stability' },
  { key: 'overall', label: 'Overall' },
];

export const ExplanationPanel: FC<Props> = ({ comparison, labelA, labelB }) => {
  const { winner, explanation } = comparison;

  return (
    <div className="explanation-panel">
      <h3 className="explanation-panel__title">Analysis Summary</h3>

      {/* Category winner table */}
      <div className="winner-table">
        {CATEGORY_ROWS.map(({ key, label }) => {
          const w = winner[key];
          const isOverall = key === 'overall';
          return (
            <div
              key={key}
              className={`winner-row ${isOverall ? 'winner-row--overall' : ''}`}
            >
              <span className="winner-row__label">{label}</span>
              <span
                className={`winner-row__winner winner-row__winner--${w.toLowerCase()}`}
              >
                {w === 'tie' ? '—' : WINNER_LABELS[w](labelA, labelB)}
              </span>
            </div>
          );
        })}
      </div>

      {/* Explanation lines */}
      <div className="explanation-lines">
        {explanation.map((line, i) => (
          <p key={i} className="explanation-line">
            <span className="explanation-line__bullet">›</span>
            {line}
          </p>
        ))}
      </div>
    </div>
  );
};
