import { isUnits, UNIT_LABELS, UNITS, type Units } from '../types';

export interface UnitsSelectProps {
  value: Units;
  onChange: (units: Units) => void;
}

export function UnitsSelect({ value, onChange }: UnitsSelectProps) {
  return (
    <div className="field">
      <label htmlFor="units-select">Units</label>
      <select
        id="units-select"
        value={value}
        onChange={(e) => {
          if (isUnits(e.target.value)) onChange(e.target.value);
        }}
      >
        {UNITS.map((u) => (
          <option key={u} value={u}>
            {UNIT_LABELS[u]}
          </option>
        ))}
      </select>
    </div>
  );
}
