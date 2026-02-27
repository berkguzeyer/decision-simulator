import type { DecisionScenario } from '../models/DecisionScenario';
import type { ScoreWeights } from '../models/ScoreWeights';
import type {
  SimulationResult,
  YearlyProjection,
} from '../models/SimulationResult';
import { TaxEngine } from './TaxEngine';
import { ExpenseEngine } from './ExpenseEngine';
import { ScoreCalculator } from './ScoreCalculator';
import { MonteCarloEngine } from './MonteCarloEngine';
import { clamp } from '../utils/math';

// 4% safe withdrawal rule for FI estimation
const SAFE_WITHDRAWAL_RATE = 0.04;

/**
 * Core deterministic simulation engine.
 *
 * Income model:
 *   Year N gross = baseSalary × (1 + salaryGrowthRate)^N + bonus
 *   where bonus = baseSalary × annualBonusPercent / 100 (does not compound)
 *
 * Net worth:
 *   Each year: netWorth += investmentContribution × (compounded from prior years)
 *   Investment value = prior × (1 + return) + new contribution
 *
 * Financial Independence:
 *   FI achieved when investmentValue × SAFE_WITHDRAWAL_RATE >= annual expenses
 */
export class DecisionEngine {
  static run(
    scenario: DecisionScenario,
    projectionYears: number,
    weights: ScoreWeights,
    annualReturnOverride?: number
  ): SimulationResult {
    const years = clamp(projectionYears, 1, 50);
    const { jobOffer, cityProfile, investmentStrategy } = scenario;

    const baseExpenses = ExpenseEngine.compute(cityProfile);
    const annualReturn =
      annualReturnOverride ?? investmentStrategy.expectedAnnualReturn;

    const projections: YearlyProjection[] = [];
    let investmentValue = 0;
    let cumulativeEarnings = 0;
    let fiYear: number | null = null;

    for (let y = 1; y <= years; y++) {
      // Income projection
      const salaryThisYear =
        jobOffer.baseSalary * Math.pow(1 + jobOffer.salaryGrowthRate, y - 1);
      const bonus = jobOffer.baseSalary * (jobOffer.annualBonusPercent / 100);
      const grossIncome = salaryThisYear + bonus;

      // Tax
      const tax = TaxEngine.compute(grossIncome, cityProfile.stateIncomeTaxRate);

      // Expenses (inflation-adjusted)
      const expenses = ExpenseEngine.inflationAdjusted(baseExpenses, y - 1);

      // Disposable income after tax + expenses
      const disposableIncome = tax.netIncome - expenses.total;

      // Investment contribution (from gross, pre-expense — like 401k/IRA)
      const investmentContribution = Math.max(
        0,
        grossIncome * investmentStrategy.contributionRate
      );

      // Investment value: prior value × (1 + return) + new contribution
      investmentValue =
        investmentValue * (1 + annualReturn) + investmentContribution;

      // Net worth includes investment + any residual disposable
      const residualSavings = Math.max(0, disposableIncome - investmentContribution);
      const netWorth = investmentValue + residualSavings * y * 0.5; // simplified cash savings

      cumulativeEarnings += grossIncome;

      // FI check: can investment sustain annual expenses?
      if (
        fiYear === null &&
        investmentValue * SAFE_WITHDRAWAL_RATE >= expenses.total
      ) {
        fiYear = y;
      }

      projections.push({
        year: y,
        grossIncome,
        federalTax: tax.federalTax,
        stateTax: tax.stateTax,
        ficaTax: tax.ficaTax,
        netIncome: tax.netIncome,
        totalExpenses: expenses.total,
        disposableIncome,
        investmentContribution,
        investmentValue,
        netWorth,
        cumulativeEarnings,
      });
    }

    const lastProjection = projections[projections.length - 1];
    const totalNetEarnings = projections.reduce((s, p) => s + p.netIncome, 0);
    const avgDisposable =
      projections.reduce((s, p) => s + p.disposableIncome, 0) / years;

    const derivedScores = ScoreCalculator.computeAll(
      scenario,
      projections,
      weights
    );

    const monteCarlo = MonteCarloEngine.run(scenario, projectionYears, weights);

    return {
      scenarioId: scenario.id,
      projectionYears: years,
      yearlyProjections: projections,
      totalGrossEarnings: cumulativeEarnings,
      totalNetEarnings,
      averageAnnualDisposableIncome: avgDisposable,
      finalNetWorth: lastProjection?.netWorth ?? 0,
      financialIndependenceYear: fiYear,
      derivedScores,
      monteCarlo,
    };
  }
}
