import type { FC } from 'react';

interface Props {
  label: string;
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
}

export const TextInput: FC<Props> = ({ label, value, placeholder, onChange }) => (
  <div className="field">
    <label className="field__label">{label}</label>
    <input
      type="text"
      className="text-input"
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
    />
  </div>
);
