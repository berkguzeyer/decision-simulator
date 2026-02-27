import type { FC } from 'react';

interface Props {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  format?: (v: number) => string;
  onChange: (value: number) => void;
  helpText?: string;
}

export const SliderInput: FC<Props> = ({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  format,
  onChange,
  helpText,
}) => {
  const displayValue = format ? format(value) : `${value}${unit}`;
  const pct = ((value - min) / (max - min)) * 100;

  return (
    <div className="field">
      <div className="field__header">
        <label className="field__label">{label}</label>
        <span className="field__value">{displayValue}</span>
      </div>
      <div className="slider-track">
        <input
          type="range"
          className="slider"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          style={{ '--pct': `${pct}%` } as React.CSSProperties}
        />
      </div>
      <div className="field__range-labels">
        <span>{format ? format(min) : `${min}${unit}`}</span>
        <span>{format ? format(max) : `${max}${unit}`}</span>
      </div>
      {helpText && <p className="field__help">{helpText}</p>}
    </div>
  );
};
