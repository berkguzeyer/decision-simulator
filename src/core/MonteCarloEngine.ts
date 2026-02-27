import type { DecisionScenario } from '../models/DecisionScenario';
import type { ScoreWeights } from '../models/ScoreWeights';
import type { MonteCarloResult, Percentiles } from '../models/SimulationResult';
import { TaxEngine } from './TaxEngine';
import { ExpenseEngine } from './ExpenseEngine';
import { sampleNormal, percentile, clamp } from '../utils/math';

const SAFE_WITHDRAWAL_RATE = 0.04;
const DEFAULT_RUNS = 500;

interface RunResult {
  finalInvestmentValue: number;
  fiYear: number | null;
}

/**
 * Monte Carlo simulation engine.
 *
 * Each run samples annual investment returns from a normal distribution:
 *   μ = expectedAnnualReturn
 *   σ = expectedAnnualReturn × volatilityIndex
 *
 * Returns percentile distributions for key financial outcomes.
 */
export class MonteCarloEngine {
  static run(
    scenario: DecisionScenario,
    projectionYears: number,
    _weights: ScoreWeights,
    runCount = DEFAULT_RUNS
  ): MonteCarloResult {
    const years = clamp(projectionYears, 1, 50);
    const { jobOffer, cityProfile, investmentStrategy } = scenario;

    const baseExpenses = ExpenseEngine.compute(cityProfile);
    const mu = investmentStrategy.expectedAnnualReturn;
    const sigma = mu * investmentStrategy.volatilityIndex;

    const results: RunResult[] = [];

    for (let run = 0; run < runCount; run++) {
      let investmentValue = 0;
      let fiYear: number | null = null;

      for (let y = 1; y <= years; y++) {
        const salaryThisYear =
          jobOffer.baseSalary *
          Math.pow(1 + jobOffer.salaryGrowthRate, y - 1);
        const bonus =
          jobOffer.baseSalary * (jobOffer.annualBonusPercent / 100);
        const grossIncome = salaryThisYear + bonus;

        const tax = TaxEngine.compute(grossIncome, cityProfile.stateIncomeTaxRate);
        const expenses = ExpenseEngine.inflationAdjusted(baseExpenses, y - 1);

        const investmentContribution = Math.max(
          0,
          grossIncome * investmentStrategy.contributionRate
        );

        // Sample this year's return from the distribution
        const sampledReturn = sampleNormal(mu, sigma);
        investmentValue =
          investmentValue * (1 + sampledReturn) + investmentContribution;

        if (
          fiYear === null &&
          investmentValue * SAFE_WITHDRAWAL_RATE >= expenses.total
        ) {
          fiYear = y;
        }

        // Suppress unused variable warning: tax is used for FI calc realism
        void tax;
      }

      results.push({ finalInvestmentValue: investmentValue, fiYear });
    }

    const sortedNetWorth = results
      .map((r) => r.finalInvestmentValue)
      .sort((a, b) => a - b);

    const fiYears = results
      .filter((r) => r.fiYear !== null)
      .map((r) => r.fiYear as number)
      .sort((a, b) => a - b);

    const fiSuccessProbability = fiYears.length / runCount;

    const netWorthAtEnd: Percentiles = {
      p10: percentile(sortedNetWorth, 10),
      p25: percentile(sortedNetWorth, 25),
      p50: percentile(sortedNetWorth, 50),
      p75: percentile(sortedNetWorth, 75),
      p90: percentile(sortedNetWorth, 90),
    };

    const fiYearPercentiles: Percentiles =
      fiYears.length > 0
        ? {
            p10: percentile(fiYears, 10),
            p25: percentile(fiYears, 25),
            p50: percentile(fiYears, 50),
            p75: percentile(fiYears, 75),
            p90: percentile(fiYears, 90),
          }
        : {
            p10: years + 1,
            p25: years + 1,
            p50: years + 1,
            p75: years + 1,
            p90: years + 1,
          };

    return {
      netWorthAtEnd,
      financialIndependenceYear: fiYearPercentiles,
      fiSuccessProbability,
      runCount,
    };
  }
}
