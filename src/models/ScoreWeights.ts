export interface ScoreWeights {
  financial: number;         // importance of financial health
  stressReduction: number;   // importance of low stress
  timeFreedom: number;       // importance of free time
  careerTrajectory: number;  // importance of career growth
  stability: number;         // importance of job/life stability
}

export const DEFAULT_SCORE_WEIGHTS: ScoreWeights = {
  financial: 0.30,
  stressReduction: 0.20,
  timeFreedom: 0.20,
  careerTrajectory: 0.20,
  stability: 0.10,
};

/** Normalizes weights so they sum to exactly 1.0 */
export function normalizeWeights(weights: ScoreWeights): ScoreWeights {
  const total =
    weights.financial +
    weights.stressReduction +
    weights.timeFreedom +
    weights.careerTrajectory +
    weights.stability;

  if (total === 0) return DEFAULT_SCORE_WEIGHTS;

  return {
    financial: weights.financial / total,
    stressReduction: weights.stressReduction / total,
    timeFreedom: weights.timeFreedom / total,
    careerTrajectory: weights.careerTrajectory / total,
    stability: weights.stability / total,
  };
}
