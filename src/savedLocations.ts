import type { SearchResult } from './search';
import type { SavedLocation, Units } from './types';

type Weather = NonNullable<SavedLocation['weather']>;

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

function updateItem(
  state: SavedLocation[],
  id: string,
  update: (item: SavedLocation) => SavedLocation,
): SavedLocation[] {
  const target = state.find((item) => item.id === id);
  if (target === undefined) return state;
  const next = update(target);
  if (next === target) return state;
  return state.map((item) => (item === target ? next : item));
}

export function locationsReducer(state: SavedLocation[], action: LocationsAction): SavedLocation[] {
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
