import { useState, useMemo, useCallback } from 'react';
import type { DecisionScenario } from '../models/DecisionScenario';
import type { ScoreWeights } from '../models/ScoreWeights';
import type { SimulationResult, ComparisonResult } from '../models/SimulationResult';
import { createDefaultScenario } from '../models/DecisionScenario';
import { DEFAULT_SCORE_WEIGHTS } from '../models/ScoreWeights';
import { RiskLevel } from '../models/InvestmentStrategy';
import { DecisionEngine } from '../core/DecisionEngine';
import { ExplanationEngine } from '../core/ExplanationEngine';

export interface SimulationState {
  scenarioA: DecisionScenario;
  scenarioB: DecisionScenario;
  projectionYears: number;
  weights: ScoreWeights;
  resultA: SimulationResult | null;
  resultB: SimulationResult | null;
  comparison: ComparisonResult | null;
  isComputed: boolean;
}

export interface SimulationActions {
  updateScenarioA: (patch: Partial<DecisionScenario>) => void;
  updateScenarioB: (patch: Partial<DecisionScenario>) => void;
  setProjectionYears: (years: number) => void;
  setWeights: (weights: ScoreWeights) => void;
  runSimulation: () => void;
  resetAll: () => void;
}

const DEFAULT_A = createDefaultScenario('A', 'Scenario A');
const DEFAULT_B: DecisionScenario = {
  ...createDefaultScenario('B', 'Scenario B'),
  jobOffer: {
    title: 'Senior Engineer',
    company: 'Company B',
    baseSalary: 150_000,
    annualBonusPercent: 15,
    salaryGrowthRate: 0.03,
    weeklyHours: 55,
    commuteMinutesPerDay: 60,
    careerGrowthMultiplier: 1.5,
    jobStabilityScore: 0.7,
    remoteFlexibilityScore: 0.3,
  },
  cityProfile: {
    name: 'San Francisco, CA',
    costOfLivingIndex: 1.8,
    stateIncomeTaxRate: 0.093,
    monthlyRentEstimate: 3_800,
    medianHomePriceEstimate: 1_300_000,
    monthlyChildcareCost: 0,
    lifestyleExpenseIndex: 1.7,
  },
  investmentStrategy: {
    name: 'Aggressive Growth',
    expectedAnnualReturn: 0.10,
    volatilityIndex: 0.25,
    contributionRate: 0.20,
    riskLevel: RiskLevel.High,
    liquidityScore: 0.5,
  },
};

export function useSimulation(): SimulationState & SimulationActions {
  const [scenarioA, setScenarioA] = useState<DecisionScenario>(DEFAULT_A);
  const [scenarioB, setScenarioB] = useState<DecisionScenario>(DEFAULT_B);
  const [projectionYears, setProjectionYears] = useState(20);
  const [weights, setWeights] = useState<ScoreWeights>(DEFAULT_SCORE_WEIGHTS);
  const [resultA, setResultA] = useState<SimulationResult | null>(null);
  const [resultB, setResultB] = useState<SimulationResult | null>(null);
  const [comparison, setComparison] = useState<ComparisonResult | null>(null);

  const isComputed = resultA !== null && resultB !== null;

  const updateScenarioA = useCallback((patch: Partial<DecisionScenario>) => {
    setScenarioA((prev) => ({ ...prev, ...patch }));
    setResultA(null);
    setComparison(null);
  }, []);

  const updateScenarioB = useCallback((patch: Partial<DecisionScenario>) => {
    setScenarioB((prev) => ({ ...prev, ...patch }));
    setResultB(null);
    setComparison(null);
  }, []);

  const runSimulation = useCallback(() => {
    const rA = DecisionEngine.run(scenarioA, projectionYears, weights);
    const rB = DecisionEngine.run(scenarioB, projectionYears, weights);
    const cmp = ExplanationEngine.compare(scenarioA, scenarioB, rA, rB, weights);
    setResultA(rA);
    setResultB(rB);
    setComparison(cmp);
  }, [scenarioA, scenarioB, projectionYears, weights]);

  const resetAll = useCallback(() => {
    setScenarioA(createDefaultScenario('A', 'Scenario A'));
    setScenarioB({ ...createDefaultScenario('B', 'Scenario B') });
    setResultA(null);
    setResultB(null);
    setComparison(null);
    setProjectionYears(20);
    setWeights(DEFAULT_SCORE_WEIGHTS);
  }, []);

  return useMemo(
    () => ({
      scenarioA,
      scenarioB,
      projectionYears,
      weights,
      resultA,
      resultB,
      comparison,
      isComputed,
      updateScenarioA,
      updateScenarioB,
      setProjectionYears,
      setWeights,
      runSimulation,
      resetAll,
    }),
    [
      scenarioA,
      scenarioB,
      projectionYears,
      weights,
      resultA,
      resultB,
      comparison,
      isComputed,
      updateScenarioA,
      updateScenarioB,
      runSimulation,
      resetAll,
    ]
  );
}
