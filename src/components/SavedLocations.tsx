import type { Dispatch } from 'react';
import type { LocationsAction } from '../savedLocations';
import type { SavedLocation } from '../types';
import { SavedLocationItem } from './SavedLocationItem';

export interface SavedLocationsProps {
  locations: readonly SavedLocation[];
  dispatch: Dispatch<LocationsAction>;
}

export function SavedLocations({ locations, dispatch }: SavedLocationsProps) {
  if (locations.length === 0) {
    return <p>No saved locations yet.</p>;
  }
  return (
    <ul className="saved-list">
      {locations.map((location) => (
        <SavedLocationItem key={location.id} location={location} dispatch={dispatch} />
      ))}
    </ul>
  );
}
