import { fetchWeather, geocode, type GeoResult, type Weather } from './api';
import type { Units } from './types';

export interface SearchResult {
  place: GeoResult;
  units: Units;
  weather: Weather;
}

export type SearchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; result: SearchResult }
  | { status: 'error'; message: string };

export const NETWORK_ERROR_MESSAGE =
  "Couldn't load the weather. Check your connection and try again.";

export async function runSearch(
  city: string,
  units: Units,
  signal: AbortSignal,
): Promise<SearchState> {
  try {
    const place = await geocode(city, signal);
    if (place === null) {
      return { status: 'error', message: `City "${city}" not found.` };
    }
    const weather = await fetchWeather(place.latitude, place.longitude, units, signal);
    return { status: 'success', result: { place, units, weather } };
  } catch {
    return { status: 'error', message: NETWORK_ERROR_MESSAGE };
  }
}
