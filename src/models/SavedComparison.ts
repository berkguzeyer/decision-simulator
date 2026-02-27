import type { DecisionScenario } from './DecisionScenario';
import type { ScoreWeights } from './ScoreWeights';
import type { SimulationResult, ComparisonResult } from './SimulationResult';

export interface SavedComparison {
  id: string;
  name: string;
  createdAt: string; // ISO date string
  projectionYears: number;
  scenarioA: DecisionScenario;
  scenarioB: DecisionScenario;
  weights: ScoreWeights;
  resultA: SimulationResult;
  resultB: SimulationResult;
  comparison: ComparisonResult;
}
