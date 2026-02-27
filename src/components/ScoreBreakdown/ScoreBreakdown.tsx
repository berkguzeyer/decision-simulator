import type { FC } from 'react';
import type { DerivedScores } from '../../models/SimulationResult';
import { ScoreBar } from './ScoreBar';

interface Props {
  scoresA: DerivedScores;
  scoresB: DerivedScores;
  labelA: string;
  labelB: string;
}

export const ScoreBreakdown: FC<Props> = ({ scoresA, scoresB, labelA, labelB }) => {
  return (
    <div className="score-breakdown">
      <div className="score-breakdown__overall">
        <div className="overall-score overall-score--a">
          <span className="overall-score__label">{labelA}</span>
          <span className="overall-score__value">
            {(scoresA.lifeScore * 100).toFixed(1)}
          </span>
          <span className="overall-score__unit">/ 100</span>
        </div>
        <div className="overall-score__vs">VS</div>
        <div className="overall-score overall-score--b">
          <span className="overall-score__label">{labelB}</span>
          <span className="overall-score__value">
            {(scoresB.lifeScore * 100).toFixed(1)}
          </span>
          <span className="overall-score__unit">/ 100</span>
        </div>
      </div>

      <div className="score-breakdown__bars">
        <ScoreBar
          label="Financial Health"
          valueA={scoresA.financialHealthScore}
          valueB={scoresB.financialHealthScore}
          labelA={labelA}
          labelB={labelB}
        />
        <ScoreBar
          label="Stress"
          valueA={scoresA.stressScore}
          valueB={scoresB.stressScore}
          labelA={labelA}
          labelB={labelB}
          invertWinner
        />
        <ScoreBar
          label="Time Freedom"
          valueA={scoresA.timeFreedomScore}
          valueB={scoresB.timeFreedomScore}
          labelA={labelA}
          labelB={labelB}
        />
        <ScoreBar
          label="Career Trajectory"
          valueA={scoresA.careerTrajectoryScore}
          valueB={scoresB.careerTrajectoryScore}
          labelA={labelA}
          labelB={labelB}
        />
        <ScoreBar
          label="Stability"
          valueA={scoresA.stabilityScore}
          valueB={scoresB.stabilityScore}
          labelA={labelA}
          labelB={labelB}
        />
      </div>
    </div>
  );
};
