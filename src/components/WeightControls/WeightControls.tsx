import type { FC } from 'react';
import type { ScoreWeights } from '../../models/ScoreWeights';
import { normalizeWeights } from '../../models/ScoreWeights';

interface Props {
  weights: ScoreWeights;
  onChange: (weights: ScoreWeights) => void;
}

const DIMENSIONS: { key: keyof ScoreWeights; label: string; description: string }[] = [
  {
    key: 'financial',
    label: 'Financial Health',
    description: 'Net worth, savings rate, disposable income',
  },
  {
    key: 'stressReduction',
    label: 'Stress Reduction',
    description: 'Low stress lifestyle and manageable workload',
  },
  {
    key: 'timeFreedom',
    label: 'Time Freedom',
    description: 'Hours available outside of work and commute',
  },
  {
    key: 'careerTrajectory',
    label: 'Career Trajectory',
    description: 'Long-term growth potential and advancement',
  },
  {
    key: 'stability',
    label: 'Stability',
    description: 'Job security and investment liquidity',
  },
];

export const WeightControls: FC<Props> = ({ weights, onChange }) => {
  const normalized = normalizeWeights(weights);

  const handleChange = (key: keyof ScoreWeights, value: number) => {
    onChange({ ...weights, [key]: value });
  };

  return (
    <div className="weight-controls">
      <div className="weight-controls__header">
        <h3 className="weight-controls__title">Priority Weights</h3>
        <p className="weight-controls__subtitle">
          Adjust what matters most to you. Weights are auto-normalized.
        </p>
      </div>

      <div className="weight-controls__fields">
        {DIMENSIONS.map(({ key, label, description }) => {
          const raw = weights[key];
          const pct = (normalized[key] * 100).toFixed(1);

          return (
            <div key={key} className="weight-field">
              <div className="weight-field__header">
                <span className="weight-field__label">{label}</span>
                <span className="weight-field__pct">{pct}%</span>
              </div>
              <p className="weight-field__desc">{description}</p>
              <div className="weight-field__slider-row">
                <input
                  type="range"
                  className="slider"
                  min={0}
                  max={1}
                  step={0.05}
                  value={raw}
                  style={{
                    '--pct': `${raw * 100}%`,
                  } as React.CSSProperties}
                  onChange={(e) => handleChange(key, Number(e.target.value))}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Visual breakdown bar */}
      <div className="weight-bar">
        {DIMENSIONS.map(({ key }, i) => (
          <div
            key={key}
            className={`weight-bar__segment weight-bar__segment--${i}`}
            style={{ width: `${normalized[key] * 100}%` }}
            title={`${DIMENSIONS[i]?.label}: ${(normalized[key] * 100).toFixed(1)}%`}
          />
        ))}
      </div>
    </div>
  );
};
