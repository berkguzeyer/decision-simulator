import { useState, useCallback } from 'react';
import type { SavedComparison } from '../models/SavedComparison';
import {
  loadSavedComparisons,
  saveComparison,
  deleteComparison,
  exportToJson,
  generateId,
} from '../utils/storage';
import type { DecisionScenario } from '../models/DecisionScenario';
import type { ScoreWeights } from '../models/ScoreWeights';
import type { SimulationResult, ComparisonResult } from '../models/SimulationResult';

export function useScenarioStorage() {
  const [savedComparisons, setSavedComparisons] = useState<SavedComparison[]>(
    () => loadSavedComparisons()
  );

  const save = useCallback(
    (
      name: string,
      scenarioA: DecisionScenario,
      scenarioB: DecisionScenario,
      weights: ScoreWeights,
      resultA: SimulationResult,
      resultB: SimulationResult,
      comparison: ComparisonResult
    ) => {
      const entry: SavedComparison = {
        id: generateId(),
        name,
        createdAt: new Date().toISOString(),
        projectionYears: resultA.projectionYears,
        scenarioA,
        scenarioB,
        weights,
        resultA,
        resultB,
        comparison,
      };
      saveComparison(entry);
      setSavedComparisons(loadSavedComparisons());
    },
    []
  );

  const remove = useCallback((id: string) => {
    deleteComparison(id);
    setSavedComparisons(loadSavedComparisons());
  }, []);

  const exportComparison = useCallback((comparison: SavedComparison) => {
    exportToJson(
      comparison,
      `decision-simulator-${comparison.name.replace(/\s+/g, '-').toLowerCase()}-${comparison.id}.json`
    );
  }, []);

  return { savedComparisons, save, remove, exportComparison };
}
