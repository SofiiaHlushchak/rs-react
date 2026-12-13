import { useEffect, type Dispatch } from 'react';
import { refetchLocation } from '../refetch';
import type { LocationsAction } from '../savedLocations';
import type { SavedLocation } from '../types';
import { WeatherCard } from './WeatherCard';

export interface SavedLocationItemProps {
  location: SavedLocation;
  dispatch: Dispatch<LocationsAction>;
}

export function SavedLocationItem({ location, dispatch }: SavedLocationItemProps) {
  const { id, name, latitude, longitude, units, status, weather, error } = location;
  const label = `${name} (${units})`;

  useEffect(() => {
    const controller = new AbortController();
    if (status === 'loading') {
      refetchLocation({ id, latitude, longitude, units }, controller.signal).then((action) => {
        if (!controller.signal.aborted) dispatch(action);
      });
    }
    return () => controller.abort();
  }, [status, id, latitude, longitude, units, dispatch]);

  return (
    <li className="saved-item" aria-label={label}>
      {weather ? <WeatherCard name={name} units={units} weather={weather} /> : <h3>{name}</h3>}
      {status === 'loading' && <output>Updating…</output>}
      {status === 'error' && <p role="alert">{error}</p>}
      <button
        type="button"
        aria-label={`Refetch ${label}`}
        disabled={status === 'loading'}
        onClick={() => dispatch({ type: 'refetchStarted', id })}
      >
        Refetch
      </button>
      <button
        type="button"
        aria-label={`Remove ${label}`}
        onClick={() => dispatch({ type: 'removed', id })}
      >
        Remove
      </button>
    </li>
  );
}
