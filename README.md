# Decision Simulator

A life decision modeling engine that helps you compare two scenarios across jobs, cities, investments, and lifestyle — projected over 10–30 years.

![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?style=flat-square&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-18-61dafb?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5-646cff?style=flat-square&logo=vite&logoColor=white)
![Zero UI libs](https://img.shields.io/badge/UI_libraries-none-10b981?style=flat-square)

---

## What it does

Most decision tools are calculators. This is a simulation engine.

You configure two life scenarios — each with a job offer, a city, an investment strategy, and a lifestyle profile — and the engine models the long-term consequences of each choice across five dimensions: financial health, stress, time freedom, career trajectory, and stability.

It then tells you which scenario wins, why, and how confident it is.

---

## Features

- **Dual scenario input** — configure Scenario A and Scenario B side-by-side across four domains
- **10–30 year projection engine** — year-by-year income, tax, expense, investment, and net worth modeling
- **Monte Carlo simulation** — 500 runs with normally-distributed returns, outputs P10/P25/P50/P75/P90 percentiles
- **Five derived scores** — stress, time freedom, career trajectory, stability, financial health
- **Composite life score** — weighted by your own priorities, adjustable in real time
- **SVG radar chart** — hand-rolled polygon chart comparing all five dimensions
- **SVG line chart** — net worth and income trajectories with percentile bands
- **Explanation engine** — plain-English summary of why one scenario wins
- **Save & export** — persist comparisons to localStorage, export any comparison to JSON
- **Zero UI libraries** — every component and chart built from scratch

---

## Tech stack

| Layer | Choice |
|---|---|
| Framework | React 18 (functional components, hooks) |
| Language | TypeScript 5 — strict mode, `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess` |
| Build | Vite 5 |
| Styling | Plain CSS with custom properties — no Tailwind, no UI library |
| Charts | Hand-rolled SVG |
| State | Custom hooks (`useSimulation`, `useScenarioStorage`) |
| Persistence | `localStorage` |

---

## Architecture

```
src/
├── core/                     Pure simulation logic — no React
│   ├── DecisionEngine.ts     Deterministic N-year projection
│   ├── MonteCarloEngine.ts   500-run probabilistic simulation
│   ├── ScoreCalculator.ts    Derived quality-of-life scores
│   ├── ExplanationEngine.ts  Plain-English comparison generator
│   ├── TaxEngine.ts          2024 US federal brackets + FICA + state
│   └── ExpenseEngine.ts      Cost-of-living adjusted expenses
│
├── models/                   TypeScript domain types
│   ├── JobOffer.ts
│   ├── CityProfile.ts
│   ├── InvestmentStrategy.ts
│   ├── LifestyleProfile.ts
│   ├── DecisionScenario.ts
│   ├── SimulationResult.ts
│   └── ScoreWeights.ts
│
├── utils/
│   ├── math.ts               clamp, compound growth, tax formulas, Box-Muller sampling, percentiles
│   ├── formatting.ts         Currency, percent, score label formatters
│   └── storage.ts            localStorage helpers, JSON export
│
├── hooks/
│   ├── useSimulation.ts      All simulation state and actions
│   └── useScenarioStorage.ts Persistence hook
│
├── components/
│   ├── InputPanel/           Tabbed 4-section scenario editor
│   ├── charts/               RadarChart.tsx, LineChart.tsx
│   ├── ScoreBreakdown/       Score comparison bars
│   ├── WeightControls/       Priority weight sliders
│   ├── ExplanationPanel/     Analysis summary
│   ├── MetricCard/           Win/loss metric cards
│   └── SavedComparisons/     Saved comparison manager
│
├── pages/
│   └── SimulatorPage.tsx     Main page — orchestrates everything
│
└── styles/
    ├── variables.css         Design tokens
    ├── global.css            Reset + layout
    └── components.css        All component styles
```

---

## Data model

### JobOffer
| Field | Type | Description |
|---|---|---|
| `baseSalary` | `number` | Annual gross compensation |
| `annualBonusPercent` | `number` | Bonus as % of base |
| `salaryGrowthRate` | `number` | Annual raise rate (e.g. 0.05 = 5%) |
| `weeklyHours` | `number` | Hours worked per week |
| `commuteMinutesPerDay` | `number` | Daily round-trip commute |
| `careerGrowthMultiplier` | `number` | Long-term income amplifier (0–2) |
| `jobStabilityScore` | `number` | Job security (0–1) |
| `remoteFlexibilityScore` | `number` | Remote work availability (0–1) |

### CityProfile
| Field | Type | Description |
|---|---|---|
| `costOfLivingIndex` | `number` | Relative to US average (1.0) |
| `stateIncomeTaxRate` | `number` | State income tax rate |
| `monthlyRentEstimate` | `number` | Monthly rent in USD |
| `medianHomePriceEstimate` | `number` | Median home price |
| `monthlyChildcareCost` | `number` | Monthly childcare (0 if N/A) |
| `lifestyleExpenseIndex` | `number` | Food/transport/entertainment multiplier |

### InvestmentStrategy
| Field | Type | Description |
|---|---|---|
| `expectedAnnualReturn` | `number` | Mean annual return |
| `volatilityIndex` | `number` | Std dev as fraction of return |
| `contributionRate` | `number` | Fraction of gross income invested |
| `riskLevel` | `low \| medium \| high` | Risk classification |
| `liquidityScore` | `number` | Asset liquidity (0–1) |

### LifestyleProfile
| Field | Type | Description |
|---|---|---|
| `leisureHoursPerWeek` | `number` | Weekly discretionary hours |
| `healthScore` | `number` | Health quality (0–1) |
| `socialFulfillmentScore` | `number` | Social life satisfaction (0–1) |
| `stressBaseLevel` | `number` | Intrinsic stress tendency (0–1) |
| `personalGrowthScore` | `number` | Personal development (0–1) |

---

## Simulation engine

### Income projection
```
grossIncome(year) = baseSalary × (1 + salaryGrowthRate)^(year-1) + bonus
```

### Tax calculation
- Federal: 2024 progressive brackets (10%–37%), $14,600 standard deduction
- FICA: 6.2% Social Security (up to $168,600 cap) + 1.45% Medicare + 0.9% additional Medicare above $200K
- State: flat rate from `CityProfile.stateIncomeTaxRate`

### Expense model
```
expenses(year) = (housing + childcare + lifestyle) × 1.025^year
```
Lifestyle base: $24,000 × `costOfLivingIndex` × `lifestyleExpenseIndex`

### Net worth
```
investmentValue(year) = investmentValue(year-1) × (1 + return) + contribution
```

### Financial independence
Achieved when `investmentValue × 0.04 ≥ annual expenses` (4% safe withdrawal rule)

### Scoring formulas

**Stress Score** (lower = better):
```
0.30 × workStress + 0.20 × commuteStress + 0.25 × financialStress + 0.25 × intrinsicStress
```

**Time Freedom Score**:
```
normalize(weeklyWakingHours - committedHours, 0, 60)
effectiveCommute = commuteHours × (1 - remoteFlexibility × 0.7)
```

**Career Trajectory Score**:
```
0.45 × normalize(careerGrowthMultiplier, 0, 2)
+ 0.35 × normalize(salaryGrowthRate, 0, 0.15)
+ 0.20 × personalGrowthScore
```

**Life Score** (composite):
```
Σ weight[dimension] × score[dimension]   (weights normalized to sum to 1)
```

### Monte Carlo
- Samples annual return from `Normal(expectedAnnualReturn, expectedAnnualReturn × volatilityIndex)` each year
- Uses Box-Muller transform
- Runs 500 independent simulations
- Reports P10, P25, P50, P75, P90 for final net worth and FI year

---

## Getting started

```bash
git clone https://github.com/berkguzeyer/decision-simulator.git
cd decision-simulator
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Other commands

```bash
npm run build       # production build
npm run preview     # preview the production build
npm run type-check  # tsc --noEmit
```

---

## License

MIT
