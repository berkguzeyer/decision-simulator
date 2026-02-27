import type { FC } from 'react';

interface Option<T extends string> {
  value: T;
  label: string;
}

interface Props<T extends string> {
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
  helpText?: string;
}

export function SelectInput<T extends string>({
  label,
  value,
  options,
  onChange,
  helpText,
}: Props<T>): ReturnType<FC> {
  return (
    <div className="field">
      <label className="field__label">{label}</label>
      <select
        className="select-input"
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {helpText && <p className="field__help">{helpText}</p>}
    </div>
  );
}
