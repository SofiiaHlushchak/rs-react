import { fetchWeather } from './api';
import type { LocationsAction } from './savedLocations';
import type { SavedLocation } from './types';

export const REFETCH_ERROR_MESSAGE = "Couldn't update the weather. Try again.";

type RefetchTarget = Pick<SavedLocation, 'id' | 'latitude' | 'longitude' | 'units'>;

export async function refetchLocation(
  { id, latitude, longitude, units }: RefetchTarget,
  signal: AbortSignal,
): Promise<LocationsAction> {
  try {
    const weather = await fetchWeather(latitude, longitude, units, signal);
    return { type: 'refetchSucceeded', id, weather };
  } catch {
    return { type: 'refetchFailed', id, message: REFETCH_ERROR_MESSAGE };
  }
}
