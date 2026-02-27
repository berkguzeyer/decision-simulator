import type { FC } from 'react';

interface Props {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  prefix?: string;
  suffix?: string;
  onChange: (value: number) => void;
  helpText?: string;
}

export const NumericInput: FC<Props> = ({
  label,
  value,
  min,
  max,
  step = 1,
  prefix,
  suffix,
  onChange,
  helpText,
}) => {
  return (
    <div className="field">
      <label className="field__label">{label}</label>
      <div className="numeric-input-wrapper">
        {prefix && <span className="numeric-input__affix numeric-input__prefix">{prefix}</span>}
        <input
          type="number"
          className="numeric-input"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(e) => {
            const parsed = parseFloat(e.target.value);
            if (!isNaN(parsed)) onChange(parsed);
          }}
        />
        {suffix && <span className="numeric-input__affix numeric-input__suffix">{suffix}</span>}
      </div>
      {helpText && <p className="field__help">{helpText}</p>}
    </div>
  );
};
