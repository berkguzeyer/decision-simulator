export type { JobOffer } from './JobOffer';
export { DEFAULT_JOB_OFFER } from './JobOffer';

export type { CityProfile } from './CityProfile';
export { DEFAULT_CITY_PROFILE } from './CityProfile';

export type { InvestmentStrategy } from './InvestmentStrategy';
export { RiskLevel, DEFAULT_INVESTMENT_STRATEGY } from './InvestmentStrategy';

export type { LifestyleProfile } from './LifestyleProfile';
export { DEFAULT_LIFESTYLE_PROFILE } from './LifestyleProfile';

export type { ScoreWeights } from './ScoreWeights';
export { DEFAULT_SCORE_WEIGHTS, normalizeWeights } from './ScoreWeights';

export type { DecisionScenario } from './DecisionScenario';
export { createDefaultScenario } from './DecisionScenario';

export type {
  YearlyProjection,
  DerivedScores,
  Percentiles,
  MonteCarloResult,
  SimulationResult,
  ComparisonResult,
} from './SimulationResult';

export type { SavedComparison } from './SavedComparison';
