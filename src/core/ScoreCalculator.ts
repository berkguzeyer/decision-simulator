import type { DecisionScenario } from '../models/DecisionScenario';
import type { ScoreWeights } from '../models/ScoreWeights';
import type { DerivedScores } from '../models/SimulationResult';
import type { YearlyProjection } from '../models/SimulationResult';
import { clamp, normalize } from '../utils/math';
import { normalizeWeights } from '../models/ScoreWeights';

const WEEKLY_WAKING_HOURS = 112; // 16 waking hours × 7 days

/**
 * Derives all quality-of-life scores from scenario + simulation data.
 * All formulas are deterministic and fully testable outside React.
 */
export class ScoreCalculator {
  /**
   * Stress Score (0–1, lower = less stressful = better).
   *
   * Formula (weighted sum):
   *   - Work hours stress:   weeklyHours relative to 40-60h band
   *   - Commute stress:      commuteMinutes relative to 0-120min band
   *   - Financial stress:    inverse of savings rate headroom
   *   - Intrinsic stress:    lifestyleProfile.stressBaseLevel
   */
  static stressScore(
    scenario: DecisionScenario,
    projections: YearlyProjection[]
  ): number {
    const { jobOffer, lifestyleProfile } = scenario;

    const workStress = normalize(jobOffer.weeklyHours, 35, 70);
    const commuteStress = normalize(jobOffer.commuteMinutesPerDay, 0, 120);

    // Financial stress: if disposable income < 0 in first year → max stress
    const firstYear = projections[0];
    const financialStress =
      firstYear && firstYear.disposableIncome > 0
        ? clamp(
            1 - firstYear.disposableIncome / (firstYear.grossIncome * 0.2),
            0,
            1
          )
        : 1;

    const intrinsicStress = lifestyleProfile.stressBaseLevel;

    return clamp(
      0.30 * workStress +
      0.20 * commuteStress +
      0.25 * financialStress +
      0.25 * intrinsicStress,
      0,
      1
    );
  }

  /**
   * Time Freedom Score (0–1, higher = more free time).
   *
   * Based on discretionary hours remaining after work + commute.
   * Remote flexibility softens commute impact.
   */
  static timeFreedomScore(scenario: DecisionScenario): number {
    const { jobOffer, lifestyleProfile } = scenario;

    const effectiveCommuteHoursPerWeek =
      (jobOffer.commuteMinutesPerDay / 60) *
      5 *
      (1 - jobOffer.remoteFlexibilityScore * 0.7);

    const committedHoursPerWeek =
      jobOffer.weeklyHours + effectiveCommuteHoursPerWeek;

    const freeHours = clamp(
      WEEKLY_WAKING_HOURS - committedHoursPerWeek,
      0,
      WEEKLY_WAKING_HOURS
    );

    // Normalize: 60+ free hours = excellent, 0 = none
    const rawScore = normalize(freeHours, 0, 60);

    // Boost from intrinsic leisure preference
    const leisureBonus =
      normalize(lifestyleProfile.leisureHoursPerWeek, 0, 40) * 0.1;

    return clamp(rawScore + leisureBonus, 0, 1);
  }

  /**
   * Career Trajectory Score (0–1, higher = better career path).
   *
   * Combines: growth multiplier, salary growth rate, stability.
   */
  static careerTrajectoryScore(scenario: DecisionScenario): number {
    const { jobOffer } = scenario;

    // careerGrowthMultiplier: 0–2 → normalize to 0–1
    const growthMultiplierScore = normalize(
      jobOffer.careerGrowthMultiplier,
      0,
      2
    );

    // Salary growth rate: 0–15% → normalize
    const salaryGrowthScore = normalize(jobOffer.salaryGrowthRate, 0, 0.15);

    // Personal growth from lifestyle
    const personalGrowthScore =
      scenario.lifestyleProfile.personalGrowthScore;

    return clamp(
      0.45 * growthMultiplierScore +
      0.35 * salaryGrowthScore +
      0.20 * personalGrowthScore,
      0,
      1
    );
  }

  /**
   * Stability Score (0–1, higher = more stable).
   *
   * Combines: job stability, investment liquidity, income predictability.
   */
  static stabilityScore(scenario: DecisionScenario): number {
    const { jobOffer, investmentStrategy } = scenario;

    // Bonus stability points: higher salary growth = more opportunities (slight positive)
    const incomeGrowthBonus = normalize(jobOffer.salaryGrowthRate, 0, 0.1) * 0.1;

    return clamp(
      0.50 * jobOffer.jobStabilityScore +
      0.25 * investmentStrategy.liquidityScore +
      0.15 * (1 - investmentStrategy.volatilityIndex) +
      0.10 * incomeGrowthBonus,
      0,
      1
    );
  }

  /**
   * Financial Health Score (0–1, higher = better).
   *
   * Based on average savings rate and net worth trajectory.
   */
  static financialHealthScore(projections: YearlyProjection[]): number {
    if (projections.length === 0) return 0;

    const avgSavingsRate =
      projections.reduce((acc, p) => {
        const rate =
          p.grossIncome > 0
            ? clamp(p.investmentContribution / p.grossIncome, 0, 1)
            : 0;
        return acc + rate;
      }, 0) / projections.length;

    // Net worth trajectory: does it grow consistently?
    const last = projections[projections.length - 1];
    const first = projections[0];
    const netWorthGrowth =
      last && first && first.netWorth >= 0
        ? clamp(last.netWorth / Math.max(first.grossIncome, 1) / 10, 0, 1)
        : last && last.netWorth > 0
        ? clamp(last.netWorth / 2_000_000, 0, 1)
        : 0;

    // Savings rate: 20%+ is excellent, 0% is poor
    const savingsScore = normalize(avgSavingsRate, 0, 0.25);

    return clamp(0.5 * savingsScore + 0.5 * netWorthGrowth, 0, 1);
  }

  /**
   * Composite Life Score (0–1): weighted combination of all subscores.
   * stressScore is inverted (lower stress = higher life quality).
   */
  static lifeScore(scores: Omit<DerivedScores, 'lifeScore'>, weights: ScoreWeights): number {
    const w = normalizeWeights(weights);

    return clamp(
      w.financial * scores.financialHealthScore +
      w.stressReduction * (1 - scores.stressScore) +
      w.timeFreedom * scores.timeFreedomScore +
      w.careerTrajectory * scores.careerTrajectoryScore +
      w.stability * scores.stabilityScore,
      0,
      1
    );
  }

  /**
   * Computes all derived scores for a scenario.
   */
  static computeAll(
    scenario: DecisionScenario,
    projections: YearlyProjection[],
    weights: ScoreWeights
  ): DerivedScores {
    const stressScore = this.stressScore(scenario, projections);
    const timeFreedomScore = this.timeFreedomScore(scenario);
    const careerTrajectoryScore = this.careerTrajectoryScore(scenario);
    const stabilityScore = this.stabilityScore(scenario);
    const financialHealthScore = this.financialHealthScore(projections);

    const subscores = {
      stressScore,
      timeFreedomScore,
      careerTrajectoryScore,
      stabilityScore,
      financialHealthScore,
    };

    return {
      ...subscores,
      lifeScore: this.lifeScore(subscores, weights),
    };
  }
}
