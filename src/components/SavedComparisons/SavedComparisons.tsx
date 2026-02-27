import type { FC } from 'react';
import type { SavedComparison } from '../../models/SavedComparison';
import { formatCurrency } from '../../utils/formatting';

interface Props {
  comparisons: SavedComparison[];
  onDelete: (id: string) => void;
  onExport: (comparison: SavedComparison) => void;
}

export const SavedComparisons: FC<Props> = ({ comparisons, onDelete, onExport }) => {
  if (comparisons.length === 0) {
    return (
      <div className="saved-comparisons saved-comparisons--empty">
        <p>No saved comparisons yet. Run a simulation and click "Save Comparison".</p>
      </div>
    );
  }

  return (
    <div className="saved-comparisons">
      <h3 className="saved-comparisons__title">Saved Comparisons</h3>
      <div className="saved-comparisons__list">
        {comparisons.map((cmp) => (
          <div key={cmp.id} className="saved-card">
            <div className="saved-card__header">
              <span className="saved-card__name">{cmp.name}</span>
              <span className="saved-card__date">
                {new Date(cmp.createdAt).toLocaleDateString()}
              </span>
            </div>
            <div className="saved-card__meta">
              <span>{cmp.scenarioA.label}</span>
              <span className="saved-card__vs">vs</span>
              <span>{cmp.scenarioB.label}</span>
              <span className="saved-card__years">· {cmp.projectionYears}yr</span>
            </div>
            <div className="saved-card__summary">
              <span>
                Winner:{' '}
                <strong>
                  {cmp.comparison.winner.overall === 'A'
                    ? cmp.scenarioA.label
                    : cmp.comparison.winner.overall === 'B'
                    ? cmp.scenarioB.label
                    : 'Tie'}
                </strong>
              </span>
              <span>
                Net Worth A: {formatCurrency(cmp.resultA.finalNetWorth, true)}
              </span>
              <span>
                Net Worth B: {formatCurrency(cmp.resultB.finalNetWorth, true)}
              </span>
            </div>
            <div className="saved-card__actions">
              <button
                className="btn btn--ghost btn--sm"
                onClick={() => onExport(cmp)}
              >
                Export JSON
              </button>
              <button
                className="btn btn--danger btn--sm"
                onClick={() => onDelete(cmp.id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
