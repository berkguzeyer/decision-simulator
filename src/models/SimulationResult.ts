export interface YearlyProjection {
  year: number;
  grossIncome: number;
  federalTax: number;
  stateTax: number;
  ficaTax: number;
  netIncome: number;
  totalExpenses: number;
  disposableIncome: number;
  investmentContribution: number;
  investmentValue: number;
  netWorth: number;
  cumulativeEarnings: number;
}

export interface DerivedScores {
  /** 0–1: lower is better (less stress) */
  stressScore: number;
  /** 0–1: higher is better */
  timeFreedomScore: number;
  /** 0–1: higher is better */
  careerTrajectoryScore: number;
  /** 0–1: higher is better */
  stabilityScore: number;
  /** 0–1: higher is better */
  financialHealthScore: number;
  /** 0–1: composite weighted life quality score */
  lifeScore: number;
}

export interface Percentiles {
  p10: number;
  p25: number;
  p50: number;
  p75: number;
  p90: number;
}

export interface MonteCarloResult {
  netWorthAtEnd: Percentiles;
  financialIndependenceYear: Percentiles;
  /** 0–1 probability of reaching FI within projection window */
  fiSuccessProbability: number;
  runCount: number;
}

export interface SimulationResult {
  scenarioId: string;
  projectionYears: number;
  yearlyProjections: YearlyProjection[];

  // Summary metrics
  totalGrossEarnings: number;
  totalNetEarnings: number;
  averageAnnualDisposableIncome: number;
  finalNetWorth: number;
  financialIndependenceYear: number | null; // years from now, null if not achieved

  // Quality scores
  derivedScores: DerivedScores;

  // Probabilistic output
  monteCarlo: MonteCarloResult;
}

export interface ComparisonResult {
  scenarioAId: string;
  scenarioBId: string;
  projectionYears: number;
  winner: {
    financial: 'A' | 'B' | 'tie';
    stressReduction: 'A' | 'B' | 'tie';
    timeFreedom: 'A' | 'B' | 'tie';
    careerTrajectory: 'A' | 'B' | 'tie';
    stability: 'A' | 'B' | 'tie';
    overall: 'A' | 'B' | 'tie';
  };
  explanation: string[];
}
