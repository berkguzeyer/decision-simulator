export enum RiskLevel {
  Low = 'low',
  Medium = 'medium',
  High = 'high',
}

export interface InvestmentStrategy {
  name: string;
  expectedAnnualReturn: number; // decimal, e.g. 0.07 = 7%
  volatilityIndex: number;      // 0–1 (std dev as fraction of return)
  contributionRate: number;     // fraction of gross income, e.g. 0.15
  riskLevel: RiskLevel;
  liquidityScore: number;       // 0–1 (1 = fully liquid)
}

export const DEFAULT_INVESTMENT_STRATEGY: InvestmentStrategy = {
  name: 'Balanced Portfolio',
  expectedAnnualReturn: 0.07,
  volatilityIndex: 0.15,
  contributionRate: 0.15,
  riskLevel: RiskLevel.Medium,
  liquidityScore: 0.8,
};
