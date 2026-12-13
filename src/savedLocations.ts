import { isSavedLocation } from './guards';
import type { SearchResult } from './search';
import type { SavedLocation, Status, Units, Weather } from './types';

export type LocationsAction =
  | { type: 'added'; location: SavedLocation }
  | { type: 'removed'; id: string }
  | { type: 'refetchStarted'; id: string }
  | { type: 'refetchSucceeded'; id: string; weather: Weather }
  | { type: 'refetchFailed'; id: string; message: string };

export function locationId(latitude: number, longitude: number, units: Units): string {
  return `${latitude},${longitude},${units}`;
}

export function toSavedLocation({ place, units, weather }: SearchResult): SavedLocation {
  return {
    id: locationId(place.latitude, place.longitude, units),
    name: place.name,
    latitude: place.latitude,
    longitude: place.longitude,
    units,
    weather,
    status: 'success',
  };
}

export function isResultSaved(
  locations: readonly SavedLocation[],
  { place, units }: SearchResult,
): boolean {
  const id = locationId(place.latitude, place.longitude, units);
  return locations.some((location) => location.id === id);
}

function updateItem(
  state: readonly SavedLocation[],
  id: string,
  update: (item: SavedLocation) => SavedLocation,
): readonly SavedLocation[] {
  const target = state.find((item) => item.id === id);
  if (target === undefined) return state;
  const next = update(target);
  if (next === target) return state;
  return state.map((item) => (item === target ? next : item));
}

export function locationsReducer(
  state: readonly SavedLocation[],
  action: LocationsAction,
): readonly SavedLocation[] {
  switch (action.type) {
    case 'added':
      return state.some((item) => item.id === action.location.id)
        ? state
        : [...state, action.location];
    case 'removed':
      return state.some((item) => item.id === action.id)
        ? state.filter((item) => item.id !== action.id)
        : state;
    case 'refetchStarted':
      return updateItem(state, action.id, (item) =>
        item.status === 'loading' ? item : { ...item, status: 'loading', error: undefined },
      );
    case 'refetchSucceeded':
      return updateItem(state, action.id, (item) =>
        item.status === 'loading'
          ? {
              ...item,
              status: 'success',
              weather: action.weather,
              error: undefined,
            }
          : item,
      );
    case 'refetchFailed':
      return updateItem(state, action.id, (item) =>
        item.status === 'loading' ? { ...item, status: 'error', error: action.message } : item,
      );
  }
}

function hasMessage(error: string | undefined): error is string {
  return error !== undefined && error.trim() !== '';
}

function restoredStatus({ status, weather, error }: SavedLocation): Status {
  if (status === 'error' && hasMessage(error)) return 'error';
  if (status === 'idle') return 'idle';
  return weather === undefined ? 'idle' : 'success';
}

function normalizeRestored(item: SavedLocation): SavedLocation {
  const status = restoredStatus(item);
  return {
    ...item,
    id: locationId(item.latitude, item.longitude, item.units),
    status,
    error: status === 'error' ? item.error : undefined,
  };
}

export function parseSavedLocations(value: unknown): SavedLocation[] | null {
  if (!Array.isArray(value)) return null;
  return value
    .filter((candidate): candidate is SavedLocation => isSavedLocation(candidate))
    .map((item) => normalizeRestored(item))
    .filter((item, index, all) => all.findIndex((other) => other.id === item.id) === index);
}
