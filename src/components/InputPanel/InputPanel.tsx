import { useState } from 'react';
import type { FC } from 'react';
import type { DecisionScenario } from '../../models/DecisionScenario';
import type { JobOffer } from '../../models/JobOffer';
import type { CityProfile } from '../../models/CityProfile';
import type { InvestmentStrategy } from '../../models/InvestmentStrategy';
import type { LifestyleProfile } from '../../models/LifestyleProfile';
import { RiskLevel } from '../../models/InvestmentStrategy';
import { SliderInput } from '../inputs/SliderInput';
import { NumericInput } from '../inputs/NumericInput';
import { SelectInput } from '../inputs/SelectInput';
import { TextInput } from '../inputs/TextInput';
import { formatCurrency, formatPercent } from '../../utils/formatting';

interface Props {
  scenario: DecisionScenario;
  side: 'A' | 'B';
  onChange: (patch: Partial<DecisionScenario>) => void;
}

type TabId = 'job' | 'city' | 'investment' | 'lifestyle';

const TABS: { id: TabId; label: string }[] = [
  { id: 'job', label: 'Job Offer' },
  { id: 'city', label: 'City' },
  { id: 'investment', label: 'Investment' },
  { id: 'lifestyle', label: 'Lifestyle' },
];

const RISK_OPTIONS = [
  { value: RiskLevel.Low, label: 'Low' },
  { value: RiskLevel.Medium, label: 'Medium' },
  { value: RiskLevel.High, label: 'High' },
];

export const InputPanel: FC<Props> = ({ scenario, side, onChange }) => {
  const [activeTab, setActiveTab] = useState<TabId>('job');
  const { jobOffer, cityProfile, investmentStrategy, lifestyleProfile } = scenario;

  const patchJob = (patch: Partial<JobOffer>) =>
    onChange({ jobOffer: { ...jobOffer, ...patch } });
  const patchCity = (patch: Partial<CityProfile>) =>
    onChange({ cityProfile: { ...cityProfile, ...patch } });
  const patchInvestment = (patch: Partial<InvestmentStrategy>) =>
    onChange({ investmentStrategy: { ...investmentStrategy, ...patch } });
  const patchLifestyle = (patch: Partial<LifestyleProfile>) =>
    onChange({ lifestyleProfile: { ...lifestyleProfile, ...patch } });

  return (
    <div className={`input-panel input-panel--${side.toLowerCase()}`}>
      <div className="input-panel__header">
        <div className="input-panel__side-badge">
          Scenario {side}
        </div>
        <TextInput
          label="Label"
          value={scenario.label}
          placeholder="Scenario name"
          onChange={(label) => onChange({ label })}
        />
      </div>

      <nav className="tab-nav">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            className={`tab-nav__btn ${activeTab === tab.id ? 'tab-nav__btn--active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <div className="input-panel__content">
        {activeTab === 'job' && (
          <div className="fields-group">
            <TextInput
              label="Job Title"
              value={jobOffer.title}
              onChange={(title) => patchJob({ title })}
            />
            <TextInput
              label="Company"
              value={jobOffer.company}
              onChange={(company) => patchJob({ company })}
            />
            <NumericInput
              label="Base Salary"
              value={jobOffer.baseSalary}
              min={20_000}
              max={1_000_000}
              step={5_000}
              prefix="$"
              onChange={(baseSalary) => patchJob({ baseSalary })}
              helpText="Annual gross base compensation"
            />
            <SliderInput
              label="Annual Bonus"
              value={jobOffer.annualBonusPercent}
              min={0}
              max={100}
              step={1}
              format={(v) => `${v}% (${formatCurrency(jobOffer.baseSalary * v / 100, true)})`}
              onChange={(annualBonusPercent) => patchJob({ annualBonusPercent })}
            />
            <SliderInput
              label="Annual Salary Growth"
              value={jobOffer.salaryGrowthRate}
              min={0}
              max={0.20}
              step={0.005}
              format={formatPercent}
              onChange={(salaryGrowthRate) => patchJob({ salaryGrowthRate })}
              helpText="Expected year-over-year salary increase"
            />
            <SliderInput
              label="Weekly Hours"
              value={jobOffer.weeklyHours}
              min={20}
              max={80}
              step={1}
              unit="h"
              onChange={(weeklyHours) => patchJob({ weeklyHours })}
            />
            <SliderInput
              label="Daily Commute"
              value={jobOffer.commuteMinutesPerDay}
              min={0}
              max={180}
              step={5}
              unit=" min"
              onChange={(commuteMinutesPerDay) => patchJob({ commuteMinutesPerDay })}
            />
            <SliderInput
              label="Career Growth Multiplier"
              value={jobOffer.careerGrowthMultiplier}
              min={0}
              max={2}
              step={0.05}
              format={(v) => `${v.toFixed(2)}×`}
              onChange={(careerGrowthMultiplier) => patchJob({ careerGrowthMultiplier })}
              helpText="Long-term income amplification from career advancement (0=stagnant, 2=exceptional)"
            />
            <SliderInput
              label="Job Stability"
              value={jobOffer.jobStabilityScore}
              min={0}
              max={1}
              step={0.05}
              format={(v) => `${(v * 100).toFixed(0)}%`}
              onChange={(jobStabilityScore) => patchJob({ jobStabilityScore })}
            />
            <SliderInput
              label="Remote Flexibility"
              value={jobOffer.remoteFlexibilityScore}
              min={0}
              max={1}
              step={0.05}
              format={(v) => `${(v * 100).toFixed(0)}%`}
              onChange={(remoteFlexibilityScore) => patchJob({ remoteFlexibilityScore })}
            />
          </div>
        )}

        {activeTab === 'city' && (
          <div className="fields-group">
            <TextInput
              label="City Name"
              value={cityProfile.name}
              onChange={(name) => patchCity({ name })}
            />
            <SliderInput
              label="Cost of Living Index"
              value={cityProfile.costOfLivingIndex}
              min={0.5}
              max={3.0}
              step={0.05}
              format={(v) => `${v.toFixed(2)}× US avg`}
              onChange={(costOfLivingIndex) => patchCity({ costOfLivingIndex })}
              helpText="1.0 = US national average"
            />
            <SliderInput
              label="State Income Tax"
              value={cityProfile.stateIncomeTaxRate}
              min={0}
              max={0.15}
              step={0.001}
              format={formatPercent}
              onChange={(stateIncomeTaxRate) => patchCity({ stateIncomeTaxRate })}
            />
            <NumericInput
              label="Monthly Rent"
              value={cityProfile.monthlyRentEstimate}
              min={500}
              max={10_000}
              step={100}
              prefix="$"
              suffix="/mo"
              onChange={(monthlyRentEstimate) => patchCity({ monthlyRentEstimate })}
            />
            <NumericInput
              label="Median Home Price"
              value={cityProfile.medianHomePriceEstimate}
              min={100_000}
              max={5_000_000}
              step={10_000}
              prefix="$"
              onChange={(medianHomePriceEstimate) => patchCity({ medianHomePriceEstimate })}
            />
            <NumericInput
              label="Monthly Childcare"
              value={cityProfile.monthlyChildcareCost}
              min={0}
              max={5_000}
              step={100}
              prefix="$"
              suffix="/mo"
              onChange={(monthlyChildcareCost) => patchCity({ monthlyChildcareCost })}
              helpText="Set to 0 if not applicable"
            />
            <SliderInput
              label="Lifestyle Expense Index"
              value={cityProfile.lifestyleExpenseIndex}
              min={0.5}
              max={3.0}
              step={0.05}
              format={(v) => `${v.toFixed(2)}× US avg`}
              onChange={(lifestyleExpenseIndex) => patchCity({ lifestyleExpenseIndex })}
              helpText="Covers food, entertainment, transport, etc."
            />
          </div>
        )}

        {activeTab === 'investment' && (
          <div className="fields-group">
            <TextInput
              label="Strategy Name"
              value={investmentStrategy.name}
              onChange={(name) => patchInvestment({ name })}
            />
            <SliderInput
              label="Expected Annual Return"
              value={investmentStrategy.expectedAnnualReturn}
              min={0.01}
              max={0.25}
              step={0.005}
              format={formatPercent}
              onChange={(expectedAnnualReturn) => patchInvestment({ expectedAnnualReturn })}
              helpText="Mean annual return (before volatility adjustments)"
            />
            <SliderInput
              label="Volatility Index"
              value={investmentStrategy.volatilityIndex}
              min={0}
              max={1}
              step={0.01}
              format={(v) => `${(v * 100).toFixed(0)}%`}
              onChange={(volatilityIndex) => patchInvestment({ volatilityIndex })}
              helpText="Std deviation as fraction of return (used in Monte Carlo)"
            />
            <SliderInput
              label="Contribution Rate"
              value={investmentStrategy.contributionRate}
              min={0}
              max={0.60}
              step={0.01}
              format={(v) => `${(v * 100).toFixed(0)}% of gross (${formatCurrency(jobOffer.baseSalary * v, true)}/yr)`}
              onChange={(contributionRate) => patchInvestment({ contributionRate })}
              helpText="Fraction of gross income invested annually"
            />
            <SelectInput
              label="Risk Level"
              value={investmentStrategy.riskLevel}
              options={RISK_OPTIONS}
              onChange={(riskLevel) => patchInvestment({ riskLevel })}
            />
            <SliderInput
              label="Liquidity Score"
              value={investmentStrategy.liquidityScore}
              min={0}
              max={1}
              step={0.05}
              format={(v) => `${(v * 100).toFixed(0)}%`}
              onChange={(liquidityScore) => patchInvestment({ liquidityScore })}
              helpText="How quickly can you access funds? (1 = cash-equivalent)"
            />
          </div>
        )}

        {activeTab === 'lifestyle' && (
          <div className="fields-group">
            <SliderInput
              label="Leisure Hours / Week"
              value={lifestyleProfile.leisureHoursPerWeek}
              min={0}
              max={60}
              step={1}
              unit="h"
              onChange={(leisureHoursPerWeek) => patchLifestyle({ leisureHoursPerWeek })}
            />
            <SliderInput
              label="Health Score"
              value={lifestyleProfile.healthScore}
              min={0}
              max={1}
              step={0.05}
              format={(v) => `${(v * 100).toFixed(0)} / 100`}
              onChange={(healthScore) => patchLifestyle({ healthScore })}
              helpText="Current lifestyle health quality"
            />
            <SliderInput
              label="Social Fulfillment"
              value={lifestyleProfile.socialFulfillmentScore}
              min={0}
              max={1}
              step={0.05}
              format={(v) => `${(v * 100).toFixed(0)} / 100`}
              onChange={(socialFulfillmentScore) => patchLifestyle({ socialFulfillmentScore })}
            />
            <SliderInput
              label="Baseline Stress Level"
              value={lifestyleProfile.stressBaseLevel}
              min={0}
              max={1}
              step={0.05}
              format={(v) => `${(v * 100).toFixed(0)} / 100`}
              onChange={(stressBaseLevel) => patchLifestyle({ stressBaseLevel })}
              helpText="Intrinsic stress tendency independent of work conditions"
            />
            <SliderInput
              label="Personal Growth"
              value={lifestyleProfile.personalGrowthScore}
              min={0}
              max={1}
              step={0.05}
              format={(v) => `${(v * 100).toFixed(0)} / 100`}
              onChange={(personalGrowthScore) => patchLifestyle({ personalGrowthScore })}
            />
          </div>
        )}
      </div>
    </div>
  );
};
