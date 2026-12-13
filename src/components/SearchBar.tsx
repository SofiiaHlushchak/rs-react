import { useState, type FormEvent } from 'react';
import type { Units } from '../types';
import { CityField } from './CityField';
import { UnitsSelect } from './UnitsSelect';

export interface SearchBarProps {
  onSearch: (city: string, units: Units) => void;
}

export function SearchBar({ onSearch }: SearchBarProps) {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [validationError, setValidationError] = useState<string | null>(null);

  function handleCityChange(value: string) {
    setCity(value);
    if (validationError) setValidationError(null);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = city.trim();
    if (!trimmed) {
      setValidationError('Please enter a city name.');
      return;
    }
    setValidationError(null);
    onSearch(trimmed, units);
  }

  return (
    <form className="search-bar" aria-label="City search" onSubmit={handleSubmit} noValidate>
      <CityField value={city} error={validationError} onChange={handleCityChange} />
      <UnitsSelect value={units} onChange={setUnits} />
      <button type="submit">Search</button>
    </form>
  );
}
