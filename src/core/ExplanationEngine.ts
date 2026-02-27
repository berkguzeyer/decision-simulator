import type { DecisionScenario } from '../models/DecisionScenario';
import type { SimulationResult, ComparisonResult } from '../models/SimulationResult';
import type { ScoreWeights } from '../models/ScoreWeights';
import { formatCurrency, formatPercent } from '../utils/formatting';
import { normalizeWeights } from '../models/ScoreWeights';

type ScoreDimension = 'financial' | 'stressReduction' | 'timeFreedom' | 'careerTrajectory' | 'stability';

/**
 * Generates human-readable explanations for why one scenario outperforms another.
 * All logic is pure and deterministic.
 */
export class ExplanationEngine {
  static compare(
    scenarioA: DecisionScenario,
    scenarioB: DecisionScenario,
    resultA: SimulationResult,
    resultB: SimulationResult,
    weights: ScoreWeights
  ): ComparisonResult {
    const w = normalizeWeights(weights);
    const { derivedScores: scA } = resultA;
    const { derivedScores: scB } = resultB;

    const THRESHOLD = 0.03; // minimum difference to declare a winner

    const winner = (a: number, b: number): 'A' | 'B' | 'tie' => {
      if (Math.abs(a - b) < THRESHOLD) return 'tie';
      return a > b ? 'A' : 'B';
    };

    const financialWinner = winner(scA.financialHealthScore, scB.financialHealthScore);
    const stressWinner = winner(1 - scA.stressScore, 1 - scB.stressScore);
    const timeWinner = winner(scA.timeFreedomScore, scB.timeFreedomScore);
    const careerWinner = winner(scA.careerTrajectoryScore, scB.careerTrajectoryScore);
    const stabilityWinner = winner(scA.stabilityScore, scB.stabilityScore);
    const overallWinner = winner(scA.lifeScore, scB.lifeScore);

    const explanation = this.generateExplanation(
      scenarioA,
      scenarioB,
      resultA,
      resultB,
      {
        financial: financialWinner,
        stressReduction: stressWinner,
        timeFreedom: timeWinner,
        careerTrajectory: careerWinner,
        stability: stabilityWinner,
        overall: overallWinner,
      },
      w
    );

    return {
      scenarioAId: scenarioA.id,
      scenarioBId: scenarioB.id,
      projectionYears: resultA.projectionYears,
      winner: {
        financial: financialWinner,
        stressReduction: stressWinner,
        timeFreedom: timeWinner,
        careerTrajectory: careerWinner,
        stability: stabilityWinner,
        overall: overallWinner,
      },
      explanation,
    };
  }

  private static generateExplanation(
    a: DecisionScenario,
    b: DecisionScenario,
    resultA: SimulationResult,
    resultB: SimulationResult,
    winners: ComparisonResult['winner'],
    weights: ScoreWeights
  ): string[] {
    const lines: string[] = [];

    // Overall verdict
    if (winners.overall === 'A') {
      lines.push(
        `${a.label} scores higher overall (${(resultA.derivedScores.lifeScore * 100).toFixed(1)} vs ` +
        `${(resultB.derivedScores.lifeScore * 100).toFixed(1)} / 100) given your current priorities.`
      );
    } else if (winners.overall === 'B') {
      lines.push(
        `${b.label} scores higher overall (${(resultB.derivedScores.lifeScore * 100).toFixed(1)} vs ` +
        `${(resultA.derivedScores.lifeScore * 100).toFixed(1)} / 100) given your current priorities.`
      );
    } else {
      lines.push(
        `Both scenarios are nearly equal in composite score — your decision may hinge on personal preference.`
      );
    }

    // Financial breakdown
    const netWorthDelta = resultA.finalNetWorth - resultB.finalNetWorth;
    if (Math.abs(netWorthDelta) > 10_000) {
      const leader = netWorthDelta > 0 ? a.label : b.label;
      lines.push(
        `Financially, ${leader} builds ${formatCurrency(Math.abs(netWorthDelta), true)} more net worth ` +
        `over ${resultA.projectionYears} years. This is driven by ${
          netWorthDelta > 0
            ? `${a.jobOffer.company}'s higher salary (${formatCurrency(a.jobOffer.baseSalary, true)}) ` +
              `and ${formatPercent(a.investmentStrategy.contributionRate)} contribution rate.`
            : `${b.jobOffer.company}'s higher salary (${formatCurrency(b.jobOffer.baseSalary, true)}) ` +
              `and ${formatPercent(b.investmentStrategy.contributionRate)} contribution rate.`
        }`
      );
    }

    // FI year comparison
    const fiA = resultA.financialIndependenceYear;
    const fiB = resultB.financialIndependenceYear;
    if (fiA !== null || fiB !== null) {
      if (fiA !== null && fiB === null) {
        lines.push(
          `${a.label} reaches financial independence in year ${fiA}, while ${b.label} does not reach FI within the projection window.`
        );
      } else if (fiB !== null && fiA === null) {
        lines.push(
          `${b.label} reaches financial independence in year ${fiB}, while ${a.label} does not reach FI within the projection window.`
        );
      } else if (fiA !== null && fiB !== null) {
        const delta = fiA - fiB;
        const earlier = delta < 0 ? a.label : b.label;
        lines.push(
          `${earlier} achieves financial independence ${Math.abs(delta)} year(s) sooner ` +
          `(Year ${Math.min(fiA, fiB)} vs Year ${Math.max(fiA, fiB)}).`
        );
      }
    }

    // Work-life and stress
    if (winners.timeFreedom !== 'tie' || winners.stressReduction !== 'tie') {
      const better = winners.timeFreedom === 'A' ? a : b;
      const other = winners.timeFreedom === 'A' ? b : a;
      const deltaHours = Math.abs(
        a.jobOffer.weeklyHours - b.jobOffer.weeklyHours
      );
      if (deltaHours >= 3) {
        lines.push(
          `${better.label} offers better work-life balance with ${better.jobOffer.weeklyHours}h/week ` +
          `vs ${other.jobOffer.weeklyHours}h/week — a difference of ~${deltaHours} hours per week ` +
          `(${(deltaHours * 52).toLocaleString()} hours per year).`
        );
      }
    }

    // Stress-specific
    if (winners.stressReduction !== 'tie') {
      const lower = winners.stressReduction === 'A' ? a : b;
      const higher = winners.stressReduction === 'A' ? b : a;
      const commuteA = a.jobOffer.commuteMinutesPerDay;
      const commuteB = b.jobOffer.commuteMinutesPerDay;
      if (Math.abs(commuteA - commuteB) >= 15) {
        lines.push(
          `${lower.label}'s shorter commute (${lower.jobOffer.commuteMinutesPerDay}min/day vs ` +
          `${higher.jobOffer.commuteMinutesPerDay}min/day) meaningfully reduces daily stress.`
        );
      }
    }

    // Career trajectory
    if (winners.careerTrajectory !== 'tie') {
      const better = winners.careerTrajectory === 'A' ? a : b;
      const other = winners.careerTrajectory === 'A' ? b : a;
      lines.push(
        `${better.label} offers a stronger career trajectory — growth multiplier ${better.jobOffer.careerGrowthMultiplier.toFixed(2)} ` +
        `vs ${other.jobOffer.careerGrowthMultiplier.toFixed(2)}, with ${formatPercent(better.jobOffer.salaryGrowthRate)} ` +
        `annual salary growth vs ${formatPercent(other.jobOffer.salaryGrowthRate)}.`
      );
    }

    // Weight sensitivity warning
    const topWeight = this.topWeightedDimension(weights);
    lines.push(
      `Note: Your highest priority is "${this.dimensionLabel(topWeight)}" (${formatPercent(weights[topWeight])}). ` +
      `Shifting priorities may change which scenario leads.`
    );

    // Monte Carlo confidence
    const mcDiff =
      resultA.monteCarlo.fiSuccessProbability -
      resultB.monteCarlo.fiSuccessProbability;
    if (Math.abs(mcDiff) > 0.05) {
      const higher = mcDiff > 0 ? a : b;
      const prob = Math.max(
        resultA.monteCarlo.fiSuccessProbability,
        resultB.monteCarlo.fiSuccessProbability
      );
      lines.push(
        `Monte Carlo analysis (${resultA.monteCarlo.runCount} runs): ${higher.label} has a ` +
        `${formatPercent(prob)} probability of reaching financial independence within the window.`
      );
    }

    return lines;
  }

  private static topWeightedDimension(weights: ScoreWeights): ScoreDimension {
    const entries = Object.entries(weights) as [ScoreDimension, number][];
    return entries.reduce((max, cur) => (cur[1] > max[1] ? cur : max))[0];
  }

  private static dimensionLabel(dim: ScoreDimension): string {
    const labels: Record<ScoreDimension, string> = {
      financial: 'Financial Health',
      stressReduction: 'Stress Reduction',
      timeFreedom: 'Time Freedom',
      careerTrajectory: 'Career Trajectory',
      stability: 'Stability',
    };
    return labels[dim];
  }
}
