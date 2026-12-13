import { describe, expect, it } from 'vitest';
import { parseSavedLocations } from './savedLocations';

const WEATHER = { tempC: 3, code: 3, fetchedAt: 1 };

function stored(overrides: Record<string, unknown> = {}) {
  return {
    id: '50.45,30.52,metric',
    name: 'Kyiv',
    latitude: 50.45,
    longitude: 30.52,
    units: 'metric',
    status: 'success',
    weather: WEATHER,
    ...overrides,
  };
}

describe('parseSavedLocations: shape', () => {
  it('returns null for anything that is not an array', () => {
    expect(parseSavedLocations({ items: [] })).toBeNull();
    expect(parseSavedLocations('oops')).toBeNull();
  });

  it('drops invalid items and keeps the valid ones', () => {
    const result = parseSavedLocations([stored(), { name: 'Broken' }, stored({ units: 'kelvin' })]);
    expect(result).toEqual([stored()]);
  });
});

describe('parseSavedLocations: status normalization', () => {
  it('turns a stored loading item into success or idle', () => {
    const [withWeather, withoutWeather] =
      parseSavedLocations([
        stored({ status: 'loading' }),
        stored({
          status: 'loading',
          weather: undefined,
          units: 'imperial',
        }),
      ]) ?? [];
    expect(withWeather?.status).toBe('success');
    expect(withoutWeather?.status).toBe('idle');
  });

  it('fixes success without weather and error without a message', () => {
    const result = parseSavedLocations([
      stored({ status: 'success', weather: undefined }),
      stored({ status: 'error', units: 'imperial' }),
    ]);
    expect(result?.map((item) => item.status)).toEqual(['idle', 'success']);
  });

  it('keeps idle and a real error as they are', () => {
    const result = parseSavedLocations([
      stored({ status: 'idle' }),
      stored({ status: 'error', error: 'Offline', units: 'imperial' }),
    ]);
    expect(result?.map((item) => item.status)).toEqual(['idle', 'error']);
  });
});

describe('parseSavedLocations: ids', () => {
  it('recomputes the id instead of trusting the stored one', () => {
    const [item] = parseSavedLocations([stored({ id: 'edited-by-hand' })]) ?? [];
    expect(item?.id).toBe('50.45,30.52,metric');
  });

  it('removes items that become duplicates after the id is recomputed', () => {
    const result = parseSavedLocations([stored({ id: 'a' }), stored({ id: 'b', name: 'Kyiv 2' })]);
    expect(result).toHaveLength(1);
    expect(result?.[0]?.name).toBe('Kyiv');
  });
});

describe('parseSavedLocations: error field', () => {
  it('drops a leftover error from a non-error item', () => {
    const [item] = parseSavedLocations([stored({ status: 'success', error: 'Offline' })]) ?? [];
    expect(item?.status).toBe('success');
    expect(item?.error).toBeUndefined();
  });

  it('does not treat an empty or blank message as an error', () => {
    const result = parseSavedLocations([
      stored({ status: 'error', error: '' }),
      stored({ status: 'error', error: '   ', units: 'imperial' }),
    ]);
    expect(result?.map((item) => item.status)).toEqual(['success', 'success']);
    expect(result?.every((item) => item.error === undefined)).toBe(true);
  });
});
