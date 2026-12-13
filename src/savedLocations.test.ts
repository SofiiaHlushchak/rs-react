import { describe, expect, it } from 'vitest';
import { locationsReducer, toSavedLocation } from './savedLocations';
import type { SavedLocation } from './types';

const WEATHER = { tempC: 3, code: 3, fetchedAt: 1 };
const NEW_WEATHER = { tempC: 5, code: 61, fetchedAt: 2 };

function item(overrides: Partial<SavedLocation> = {}): SavedLocation {
  return Object.freeze({
    id: '50.45,30.52,metric',
    name: 'Kyiv',
    latitude: 50.45,
    longitude: 30.52,
    units: 'metric',
    weather: WEATHER,
    status: 'success',
    ...overrides,
  });
}

function stateOf(...items: SavedLocation[]): readonly SavedLocation[] {
  return Object.freeze(items);
}

describe('toSavedLocation', () => {
  it('builds a success item with a deterministic id from the search result', () => {
    const saved = toSavedLocation({
      place: { name: 'Kyiv', latitude: 50.45, longitude: 30.52 },
      units: 'imperial',
      weather: WEATHER,
    });

    expect(saved).toEqual(item({ id: '50.45,30.52,imperial', units: 'imperial' }));
  });
});

describe('locationsReducer: added and removed', () => {
  it('appends a new location', () => {
    expect(locationsReducer(stateOf(), { type: 'added', location: item() })).toEqual([item()]);
  });

  it('returns the same state for a duplicate id', () => {
    const state = stateOf(item());
    expect(locationsReducer(state, { type: 'added', location: item() })).toBe(state);
  });

  it('keeps the same city with other units as a separate item', () => {
    const imperial = item({
      id: '50.45,30.52,imperial',
      units: 'imperial',
    });
    const next = locationsReducer(stateOf(item()), {
      type: 'added',
      location: imperial,
    });
    expect(next).toHaveLength(2);
  });

  it('removes by id and ignores unknown ids', () => {
    const state = stateOf(item());
    expect(locationsReducer(state, { type: 'removed', id: item().id })).toEqual([]);
    expect(locationsReducer(state, { type: 'removed', id: 'nope' })).toBe(state);
  });
});

describe('locationsReducer: refetch lifecycle', () => {
  it('refetchStarted sets loading and clears the old error', () => {
    const state = stateOf(item({ status: 'error', error: 'Offline' }));
    const [next] = locationsReducer(state, {
      type: 'refetchStarted',
      id: item().id,
    });
    expect(next).toEqual(item({ status: 'loading', error: undefined }));
  });

  it('refetchStarted on a loading item returns the same state', () => {
    const state = stateOf(item({ status: 'loading' }));
    expect(locationsReducer(state, { type: 'refetchStarted', id: item().id })).toBe(state);
  });

  it('refetchSucceeded stores the new weather', () => {
    const state = stateOf(item({ status: 'loading' }));
    const action = {
      type: 'refetchSucceeded',
      id: item().id,
      weather: NEW_WEATHER,
    } as const;
    expect(locationsReducer(state, action)).toEqual([item({ weather: NEW_WEATHER })]);
  });

  it('refetchFailed sets the error and keeps the cached weather', () => {
    const state = stateOf(item({ status: 'loading' }));
    const action = {
      type: 'refetchFailed',
      id: item().id,
      message: 'Offline',
    } as const;
    expect(locationsReducer(state, action)).toEqual([item({ status: 'error', error: 'Offline' })]);
  });
});

describe('locationsReducer: ignored actions', () => {
  it('ignores results for an item that is not loading', () => {
    const state = stateOf(item());
    const success = {
      type: 'refetchSucceeded',
      id: item().id,
      weather: NEW_WEATHER,
    } as const;
    const failure = {
      type: 'refetchFailed',
      id: item().id,
      message: 'Offline',
    } as const;
    expect(locationsReducer(state, success)).toBe(state);
    expect(locationsReducer(state, failure)).toBe(state);
  });

  it('ignores actions for unknown ids', () => {
    const state = stateOf(item({ status: 'loading' }));
    expect(locationsReducer(state, { type: 'refetchStarted', id: 'nope' })).toBe(state);
  });
});

describe('locationsReducer: other items', () => {
  it('updates only the targeted item and keeps the others by reference', () => {
    const lviv = item({
      id: '49.84,24.03,metric',
      name: 'Lviv',
      latitude: 49.84,
      longitude: 24.03,
    });
    const state = stateOf(item(), lviv);

    const next = locationsReducer(state, {
      type: 'refetchStarted',
      id: item().id,
    });

    expect(next[0]?.status).toBe('loading');
    expect(next[1]).toBe(lviv);
  });
});
