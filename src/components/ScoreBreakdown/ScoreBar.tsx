import type { FC } from 'react';
import { scoreLabel } from '../../utils/formatting';

interface Props {
  label: string;
  valueA: number;
  valueB: number;
  labelA: string;
  labelB: string;
  /** When true, lower is better (stress score) */
  invertWinner?: boolean;
}

export const ScoreBar: FC<Props> = ({
  label,
  valueA,
  valueB,
  labelA,
  labelB,
  invertWinner = false,
}) => {
  const aWins = invertWinner ? valueA < valueB : valueA > valueB;
  const bWins = invertWinner ? valueB < valueA : valueB > valueA;
  const tied = Math.abs(valueA - valueB) < 0.03;

  const displayA = invertWinner ? 1 - valueA : valueA;
  const displayB = invertWinner ? 1 - valueB : valueB;

  return (
    <div className="score-bar">
      <div className="score-bar__label">{label}</div>
      <div className="score-bar__track-row">
        <div className="score-bar__side score-bar__side--a">
          <span className="score-bar__pct">{(displayA * 100).toFixed(0)}</span>
          <div className="score-bar__bar-wrap score-bar__bar-wrap--a">
            <div
              className={`score-bar__fill score-bar__fill--a ${!tied && aWins ? 'score-bar__fill--winner' : ''}`}
              style={{ width: `${displayA * 100}%` }}
            />
          </div>
        </div>

        <div className="score-bar__divider" />

        <div className="score-bar__side score-bar__side--b">
          <div className="score-bar__bar-wrap score-bar__bar-wrap--b">
            <div
              className={`score-bar__fill score-bar__fill--b ${!tied && bWins ? 'score-bar__fill--winner' : ''}`}
              style={{ width: `${displayB * 100}%` }}
            />
          </div>
          <span className="score-bar__pct">{(displayB * 100).toFixed(0)}</span>
        </div>
      </div>

      <div className="score-bar__labels-row">
        <span className={`score-bar__quality score-bar__quality--a ${!tied && aWins ? 'score-bar__quality--winner' : ''}`}>
          {labelA}: {scoreLabel(displayA)}
          {!tied && aWins && <span className="score-bar__badge">Winner</span>}
        </span>
        <span className={`score-bar__quality score-bar__quality--b ${!tied && bWins ? 'score-bar__quality--winner' : ''}`}>
          {!tied && bWins && <span className="score-bar__badge">Winner</span>}
          {scoreLabel(displayB)} :{labelB}
        </span>
      </div>
    </div>
  );
};
