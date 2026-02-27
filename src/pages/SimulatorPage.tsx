import { useState } from 'react';
import type { FC } from 'react';
import { InputPanel } from '../components/InputPanel/InputPanel';
import { RadarChart } from '../components/charts/RadarChart';
import { LineChart } from '../components/charts/LineChart';
import { ScoreBreakdown } from '../components/ScoreBreakdown/ScoreBreakdown';
import { WeightControls } from '../components/WeightControls/WeightControls';
import { ExplanationPanel } from '../components/ExplanationPanel/ExplanationPanel';
import { MetricCard } from '../components/MetricCard/MetricCard';
import { SavedComparisons } from '../components/SavedComparisons/SavedComparisons';
import { useSimulation } from '../hooks/useSimulation';
import { useScenarioStorage } from '../hooks/useScenarioStorage';
import { formatCurrency, formatPercent } from '../utils/formatting';

const COLOR_A = '#6366f1';
const COLOR_B = '#f59e0b';

const RADAR_AXES = [
  { key: 'financialHealthScore', label: 'Financial' },
  { key: 'timeFreedomScore', label: 'Time' },
  { key: 'careerTrajectoryScore', label: 'Career' },
  { key: 'stabilityScore', label: 'Stability' },
  { key: 'stressInverse', label: 'Low Stress' },
];

export const SimulatorPage: FC = () => {
  const sim = useSimulation();
  const storage = useScenarioStorage();
  const [showSaved, setShowSaved] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [showSaveDialog, setShowSaveDialog] = useState(false);

  const handleSave = () => {
    if (!sim.resultA || !sim.resultB || !sim.comparison) return;
    const name = saveName.trim() || `${sim.scenarioA.label} vs ${sim.scenarioB.label}`;
    storage.save(
      name,
      sim.scenarioA,
      sim.scenarioB,
      sim.weights,
      sim.resultA,
      sim.resultB,
      sim.comparison
    );
    setSaveName('');
    setShowSaveDialog(false);
  };

  const radarSeriesA = sim.resultA
    ? {
        label: sim.scenarioA.label,
        color: COLOR_A,
        values: {
          financialHealthScore: sim.resultA.derivedScores.financialHealthScore,
          timeFreedomScore: sim.resultA.derivedScores.timeFreedomScore,
          careerTrajectoryScore: sim.resultA.derivedScores.careerTrajectoryScore,
          stabilityScore: sim.resultA.derivedScores.stabilityScore,
          stressInverse: 1 - sim.resultA.derivedScores.stressScore,
        },
      }
    : null;

  const radarSeriesB = sim.resultB
    ? {
        label: sim.scenarioB.label,
        color: COLOR_B,
        values: {
          financialHealthScore: sim.resultB.derivedScores.financialHealthScore,
          timeFreedomScore: sim.resultB.derivedScores.timeFreedomScore,
          careerTrajectoryScore: sim.resultB.derivedScores.careerTrajectoryScore,
          stabilityScore: sim.resultB.derivedScores.stabilityScore,
          stressInverse: 1 - sim.resultB.derivedScores.stressScore,
        },
      }
    : null;

  const xLabels = sim.resultA
    ? sim.resultA.yearlyProjections.map((p) => `Y${p.year}`)
    : [];

  const lineSeriesNetWorth = [
    ...(sim.resultA
      ? [
          {
            label: sim.scenarioA.label,
            color: COLOR_A,
            data: sim.resultA.yearlyProjections.map((p) => p.netWorth),
          },
        ]
      : []),
    ...(sim.resultB
      ? [
          {
            label: sim.scenarioB.label,
            color: COLOR_B,
            data: sim.resultB.yearlyProjections.map((p) => p.netWorth),
          },
        ]
      : []),
  ];

  const lineSeriesIncome = [
    ...(sim.resultA
      ? [
          {
            label: `${sim.scenarioA.label} – Gross`,
            color: COLOR_A,
            data: sim.resultA.yearlyProjections.map((p) => p.grossIncome),
          },
        ]
      : []),
    ...(sim.resultB
      ? [
          {
            label: `${sim.scenarioB.label} – Gross`,
            color: COLOR_B,
            data: sim.resultB.yearlyProjections.map((p) => p.grossIncome),
          },
        ]
      : []),
  ];

  return (
    <div className="simulator-page">
      {/* Header */}
      <header className="app-header">
        <div className="app-header__brand">
          <span className="app-header__logo">⬡</span>
          <h1 className="app-header__title">Decision Simulator</h1>
        </div>
        <div className="app-header__actions">
          <button
            className="btn btn--ghost btn--sm"
            onClick={() => setShowSaved(!showSaved)}
          >
            {showSaved ? 'Hide Saved' : `Saved (${storage.savedComparisons.length})`}
          </button>
          <button className="btn btn--ghost btn--sm" onClick={sim.resetAll}>
            Reset
          </button>
        </div>
      </header>

      {/* Saved comparisons drawer */}
      {showSaved && (
        <div className="saved-drawer">
          <SavedComparisons
            comparisons={storage.savedComparisons}
            onDelete={storage.remove}
            onExport={storage.exportComparison}
          />
        </div>
      )}

      {/* Main content */}
      <main className="simulator-main">
        {/* Input section */}
        <section className="input-section">
          <div className="input-section__panels">
            <InputPanel
              scenario={sim.scenarioA}
              side="A"
              onChange={sim.updateScenarioA}
            />
            <div className="input-section__divider">
              <span>VS</span>
            </div>
            <InputPanel
              scenario={sim.scenarioB}
              side="B"
              onChange={sim.updateScenarioB}
            />
          </div>

          {/* Controls row */}
          <div className="controls-row">
            <div className="controls-row__years">
              <label className="field__label">Projection Window</label>
              <div className="year-selector">
                {[10, 15, 20, 25, 30].map((y) => (
                  <button
                    key={y}
                    className={`year-btn ${sim.projectionYears === y ? 'year-btn--active' : ''}`}
                    onClick={() => sim.setProjectionYears(y)}
                  >
                    {y}yr
                  </button>
                ))}
              </div>
            </div>

            <button
              className="btn btn--primary btn--lg run-btn"
              onClick={sim.runSimulation}
            >
              Run Simulation →
            </button>
          </div>
        </section>

        {/* Results section */}
        {sim.isComputed && sim.resultA && sim.resultB && sim.comparison && (
          <section className="results-section">
            {/* Headline metrics */}
            <div className="section-header">
              <h2 className="section-title">Simulation Results</h2>
              <div className="section-header__actions">
                {showSaveDialog ? (
                  <div className="save-dialog">
                    <input
                      className="text-input text-input--sm"
                      placeholder="Comparison name..."
                      value={saveName}
                      onChange={(e) => setSaveName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                      autoFocus
                    />
                    <button className="btn btn--primary btn--sm" onClick={handleSave}>
                      Save
                    </button>
                    <button
                      className="btn btn--ghost btn--sm"
                      onClick={() => setShowSaveDialog(false)}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    className="btn btn--secondary btn--sm"
                    onClick={() => setShowSaveDialog(true)}
                  >
                    Save Comparison
                  </button>
                )}
              </div>
            </div>

            {/* Key metrics grid */}
            <div className="metrics-grid">
              <MetricCard
                label="Final Net Worth"
                valueA={formatCurrency(sim.resultA.finalNetWorth, true)}
                valueB={formatCurrency(sim.resultB.finalNetWorth, true)}
                labelA={sim.scenarioA.label}
                labelB={sim.scenarioB.label}
                winnerSide={
                  sim.resultA.finalNetWorth > sim.resultB.finalNetWorth ? 'A' : 'B'
                }
              />
              <MetricCard
                label="Total Gross Earnings"
                valueA={formatCurrency(sim.resultA.totalGrossEarnings, true)}
                valueB={formatCurrency(sim.resultB.totalGrossEarnings, true)}
                labelA={sim.scenarioA.label}
                labelB={sim.scenarioB.label}
                winnerSide={
                  sim.resultA.totalGrossEarnings > sim.resultB.totalGrossEarnings
                    ? 'A'
                    : 'B'
                }
              />
              <MetricCard
                label="FI Year (deterministic)"
                valueA={
                  sim.resultA.financialIndependenceYear !== null
                    ? `Year ${sim.resultA.financialIndependenceYear}`
                    : 'Not achieved'
                }
                valueB={
                  sim.resultB.financialIndependenceYear !== null
                    ? `Year ${sim.resultB.financialIndependenceYear}`
                    : 'Not achieved'
                }
                labelA={sim.scenarioA.label}
                labelB={sim.scenarioB.label}
                winnerSide={
                  sim.resultA.financialIndependenceYear !== null &&
                  (sim.resultB.financialIndependenceYear === null ||
                    sim.resultA.financialIndependenceYear <
                      sim.resultB.financialIndependenceYear)
                    ? 'A'
                    : sim.resultB.financialIndependenceYear !== null
                    ? 'B'
                    : null
                }
                note="Year when investments sustain annual expenses (4% rule)"
              />
              <MetricCard
                label="FI Success Probability"
                valueA={formatPercent(sim.resultA.monteCarlo.fiSuccessProbability)}
                valueB={formatPercent(sim.resultB.monteCarlo.fiSuccessProbability)}
                labelA={sim.scenarioA.label}
                labelB={sim.scenarioB.label}
                winnerSide={
                  sim.resultA.monteCarlo.fiSuccessProbability >
                  sim.resultB.monteCarlo.fiSuccessProbability
                    ? 'A'
                    : 'B'
                }
                note={`From ${sim.resultA.monteCarlo.runCount} Monte Carlo runs`}
              />
              <MetricCard
                label="Avg Annual Disposable"
                valueA={formatCurrency(sim.resultA.averageAnnualDisposableIncome, true)}
                valueB={formatCurrency(sim.resultB.averageAnnualDisposableIncome, true)}
                labelA={sim.scenarioA.label}
                labelB={sim.scenarioB.label}
                winnerSide={
                  sim.resultA.averageAnnualDisposableIncome >
                  sim.resultB.averageAnnualDisposableIncome
                    ? 'A'
                    : 'B'
                }
              />
              <MetricCard
                label="Monte Carlo Median Net Worth"
                valueA={formatCurrency(
                  sim.resultA.monteCarlo.netWorthAtEnd.p50,
                  true
                )}
                valueB={formatCurrency(
                  sim.resultB.monteCarlo.netWorthAtEnd.p50,
                  true
                )}
                labelA={sim.scenarioA.label}
                labelB={sim.scenarioB.label}
                winnerSide={
                  sim.resultA.monteCarlo.netWorthAtEnd.p50 >
                  sim.resultB.monteCarlo.netWorthAtEnd.p50
                    ? 'A'
                    : 'B'
                }
                note="P50 of 500 simulated outcomes"
              />
            </div>

            {/* Visualization row */}
            <div className="viz-row">
              <div className="viz-card">
                <h3 className="viz-card__title">Life Quality Radar</h3>
                <RadarChart
                  axes={RADAR_AXES}
                  series={[
                    ...(radarSeriesA ? [radarSeriesA] : []),
                    ...(radarSeriesB ? [radarSeriesB] : []),
                  ]}
                  size={300}
                />
              </div>

              <div className="viz-card viz-card--wide">
                <h3 className="viz-card__title">Net Worth Projection</h3>
                <LineChart
                  series={lineSeriesNetWorth}
                  xLabels={xLabels}
                  yLabel="Net Worth"
                  bands={[
                    {
                      label: `${sim.scenarioA.label} range`,
                      color: COLOR_A,
                      p10: sim.resultA.yearlyProjections.map(
                        (_, i) =>
                          (sim.resultA!.monteCarlo.netWorthAtEnd.p10 *
                            (i + 1)) /
                          sim.projectionYears
                      ),
                      p90: sim.resultA.yearlyProjections.map(
                        (_, i) =>
                          (sim.resultA!.monteCarlo.netWorthAtEnd.p90 *
                            (i + 1)) /
                          sim.projectionYears
                      ),
                    },
                  ]}
                />
              </div>
            </div>

            {/* Income chart */}
            <div className="viz-card">
              <h3 className="viz-card__title">Income Growth Trajectory</h3>
              <LineChart
                series={lineSeriesIncome}
                xLabels={xLabels}
                yLabel="Annual Gross Income"
              />
            </div>

            {/* Weight controls + score breakdown */}
            <div className="analysis-row">
              <div className="analysis-card">
                <WeightControls
                  weights={sim.weights}
                  onChange={sim.setWeights}
                />
                <button
                  className="btn btn--primary btn--sm"
                  style={{ marginTop: '1rem' }}
                  onClick={sim.runSimulation}
                >
                  Recalculate with new weights
                </button>
              </div>
              <div className="analysis-card analysis-card--wide">
                <h3 className="section-title">Score Breakdown</h3>
                <ScoreBreakdown
                  scoresA={sim.resultA.derivedScores}
                  scoresB={sim.resultB.derivedScores}
                  labelA={sim.scenarioA.label}
                  labelB={sim.scenarioB.label}
                />
              </div>
            </div>

            {/* Explanation panel */}
            <ExplanationPanel
              comparison={sim.comparison}
              labelA={sim.scenarioA.label}
              labelB={sim.scenarioB.label}
            />

            {/* Monte Carlo detail */}
            <div className="mc-panel">
              <h3 className="mc-panel__title">
                Monte Carlo Distribution ({sim.resultA.monteCarlo.runCount} runs)
              </h3>
              <div className="mc-grid">
                {(['p10', 'p25', 'p50', 'p75', 'p90'] as const).map((pct) => (
                  <div key={pct} className="mc-cell">
                    <span className="mc-cell__label">{pct.toUpperCase()}</span>
                    <div className="mc-cell__values">
                      <span style={{ color: COLOR_A }}>
                        {formatCurrency(
                          sim.resultA!.monteCarlo.netWorthAtEnd[pct],
                          true
                        )}
                      </span>
                      <span style={{ color: COLOR_B }}>
                        {formatCurrency(
                          sim.resultB!.monteCarlo.netWorthAtEnd[pct],
                          true
                        )}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Empty state */}
        {!sim.isComputed && (
          <div className="empty-state">
            <div className="empty-state__icon">⬡</div>
            <h2 className="empty-state__title">Configure your scenarios above</h2>
            <p className="empty-state__body">
              Fill in job, city, investment, and lifestyle details for both scenarios,
              then click <strong>Run Simulation</strong> to model your decisions across{' '}
              {sim.projectionYears} years.
            </p>
          </div>
        )}
      </main>
    </div>
  );
};
