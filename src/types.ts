export type Units = 'metric' | 'imperial';
export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface Weather {
  tempC: number;
  code: number;
  fetchedAt: number;
}

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: Weather;
  status: Status;
  error?: string;
}

export const UNITS: readonly Units[] = ['metric', 'imperial'];

export const UNIT_LABELS: Record<Units, string> = {
  metric: 'Metric (°C)',
  imperial: 'Imperial (°F)',
};

export function isUnits(value: string): value is Units {
  return value === 'metric' || value === 'imperial';
}
