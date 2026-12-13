export interface CityFieldProps {
  value: string;
  error: string | null;
  onChange: (value: string) => void;
}

export function CityField({ value, error, onChange }: CityFieldProps) {
  return (
    <div className="field">
      <label htmlFor="city-input">City</label>
      <input
        id="city-input"
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="e.g. Kyiv"
        autoComplete="off"
        aria-invalid={error !== null}
        aria-describedby={error ? 'city-error' : undefined}
      />
      {error && (
        <p id="city-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
