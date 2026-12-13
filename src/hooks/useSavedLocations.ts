import { useReducer } from 'react';
import { locationsReducer, parseSavedLocations } from '../savedLocations';
import type { SavedLocation } from '../types';
import { readStorage, useLocalStorage } from './useLocalStorage';

export const STORAGE_KEY = 'weather-app.saved-locations';

export function useSavedLocations() {
  const [locations, dispatch] = useReducer(locationsReducer, STORAGE_KEY, (key) =>
    readStorage<SavedLocation[]>(key, [], parseSavedLocations),
  );
  useLocalStorage(STORAGE_KEY, locations);
  return { locations, dispatch };
}
