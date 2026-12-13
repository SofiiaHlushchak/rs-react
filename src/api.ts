import type { Units } from './types';

export interface GeoResult {
  name: string;
  latitude: number;
  longitude: number;
}

export interface Weather {
  tempC: number;
  code: number;
  fetchedAt: number;
}

export class ApiError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isGeoResult(value: unknown): value is GeoResult {
  return (
    isRecord(value) &&
    typeof value.name === 'string' &&
    typeof value.latitude === 'number' &&
    typeof value.longitude === 'number'
  );
}

async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new ApiError(`Request failed with status ${response.status}`, response.status);
  }
  try {
    const data: unknown = await response.json();
    return data;
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError('Response is not valid JSON');
  }
}

export function fahrenheitToCelsius(fahrenheit: number): number {
  return ((fahrenheit - 32) * 5) / 9;
}

export async function geocode(city: string, signal?: AbortSignal): Promise<GeoResult | null> {
  const params = new URLSearchParams({
    name: city,
    count: '1',
    language: 'en',
    format: 'json',
  });
  const data = await getJson(`${GEO_URL}?${params.toString()}`, signal);

  if (!isRecord(data)) throw new ApiError('Unexpected geocoding response');
  const { results } = data;
  if (results === undefined) return null;
  if (!Array.isArray(results)) throw new ApiError('Unexpected geocoding response');

  const first: unknown = results[0];
  if (first === undefined) return null;
  if (!isGeoResult(first)) throw new ApiError('Unexpected geocoding response');

  return {
    name: first.name,
    latitude: first.latitude,
    longitude: first.longitude,
  };
}

function parseCurrent(data: unknown): { temperature: number; code: number } {
  if (isRecord(data) && isRecord(data.current)) {
    const temperature = data.current.temperature_2m;
    const code = data.current.weather_code;
    if (typeof temperature === 'number' && typeof code === 'number') {
      return { temperature, code };
    }
  }
  throw new ApiError('Unexpected forecast response');
}

export async function fetchWeather(
  latitude: number,
  longitude: number,
  units: Units,
  signal?: AbortSignal,
): Promise<Weather> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,weather_code',
    temperature_unit: units === 'imperial' ? 'fahrenheit' : 'celsius',
  });
  const data = await getJson(`${FORECAST_URL}?${params.toString()}`, signal);
  const { temperature, code } = parseCurrent(data);

  return {
    tempC: units === 'imperial' ? fahrenheitToCelsius(temperature) : temperature,
    code,
    fetchedAt: Date.now(),
  };
}
