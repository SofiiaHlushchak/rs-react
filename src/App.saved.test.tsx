import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchWeather, geocode } from './api';
import { App } from './App';
import { STORAGE_KEY } from './hooks/useSavedLocations';
import { REFETCH_ERROR_MESSAGE } from './refetch';
import { deferred, searchFor, weatherWith } from './test/utils';
import type { SavedLocation, Weather } from './types';

vi.mock('./api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./api')>()),
  geocode: vi.fn(),
  fetchWeather: vi.fn(),
}));

const geocodeMock = vi.mocked(geocode);
const fetchWeatherMock = vi.mocked(fetchWeather);

const KYIV_SAVED: SavedLocation = {
  id: '50.45,30.52,metric',
  name: 'Kyiv',
  latitude: 50.45,
  longitude: 30.52,
  units: 'metric',
  status: 'success',
  weather: weatherWith(3),
};

function preload(...items: SavedLocation[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function saved() {
  return within(screen.getByRole('region', { name: 'Saved locations' }));
}

afterEach(() => {
  window.localStorage.clear();
  vi.resetAllMocks();
});

describe('Saved locations: saving and persistence', () => {
  it('saves the current result once and shows "Saved"', async () => {
    geocodeMock.mockResolvedValue({
      name: 'Kyiv',
      latitude: 50.45,
      longitude: 30.52,
    });
    fetchWeatherMock.mockResolvedValue(weatherWith(3));
    render(<App />);

    await searchFor('Kyiv');
    await userEvent.setup().click(await screen.findByRole('button', { name: 'Save' }));

    expect(saved().getByRole('heading', { name: 'Kyiv' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Saved' })).toBeDisabled();
  });

  it('keeps the list after a remount', async () => {
    geocodeMock.mockResolvedValue({
      name: 'Kyiv',
      latitude: 50.45,
      longitude: 30.52,
    });
    fetchWeatherMock.mockResolvedValue(weatherWith(3));
    const { unmount } = render(<App />);
    await searchFor('Kyiv');
    await userEvent.setup().click(await screen.findByRole('button', { name: 'Save' }));
    unmount();

    render(<App />);

    expect(saved().getByRole('heading', { name: 'Kyiv' })).toBeInTheDocument();
    expect(saved().getByText('3°C')).toBeInTheDocument();
  });

  it('restores a stored loading item without a stuck spinner', () => {
    preload({ ...KYIV_SAVED, status: 'loading' });
    render(<App />);

    expect(saved().queryByText('Updating…')).not.toBeInTheDocument();
    expect(saved().getByRole('button', { name: 'Refetch Kyiv (metric)' })).toBeEnabled();
    expect(fetchWeatherMock).not.toHaveBeenCalled();
  });
});

describe('Saved locations: refetch', () => {
  it('shows updating, then the new weather', async () => {
    preload(KYIV_SAVED);
    const pending = deferred<Weather>();
    fetchWeatherMock.mockReturnValue(pending.promise);
    render(<App />);

    await userEvent.setup().click(saved().getByRole('button', { name: 'Refetch Kyiv (metric)' }));
    expect(saved().getByText('Updating…')).toBeInTheDocument();
    expect(saved().getByRole('button', { name: 'Refetch Kyiv (metric)' })).toBeDisabled();

    await act(async () => {
      pending.resolve(weatherWith(10));
      await pending.promise;
    });

    expect(await saved().findByText('10°C')).toBeInTheDocument();
    expect(fetchWeatherMock).toHaveBeenCalledWith(50.45, 30.52, 'metric', expect.any(AbortSignal));
  });

  it('shows an error and keeps the cached weather when refetch fails', async () => {
    preload(KYIV_SAVED);
    fetchWeatherMock.mockRejectedValue(new TypeError('Failed to fetch'));
    render(<App />);

    await userEvent.setup().click(saved().getByRole('button', { name: 'Refetch Kyiv (metric)' }));

    const kyiv = within(saved().getByRole('listitem', { name: 'Kyiv (metric)' }));
    expect(await kyiv.findByRole('alert')).toHaveTextContent(REFETCH_ERROR_MESSAGE);
    expect(kyiv.getByText('3°C')).toBeInTheDocument();
  });
});

describe('Saved locations: removing', () => {
  it('removes an item and updates storage', async () => {
    preload(KYIV_SAVED);
    render(<App />);

    await userEvent.setup().click(saved().getByRole('button', { name: 'Remove Kyiv (metric)' }));

    expect(saved().getByText('No saved locations yet.')).toBeInTheDocument();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe('[]');
  });

  it('removing mid-load aborts the request and nothing comes back', async () => {
    preload(KYIV_SAVED);
    const pending = deferred<Weather>();
    fetchWeatherMock.mockReturnValue(pending.promise);
    render(<App />);
    const user = userEvent.setup();

    await user.click(saved().getByRole('button', { name: 'Refetch Kyiv (metric)' }));
    const signal = fetchWeatherMock.mock.lastCall?.[3];
    await user.click(saved().getByRole('button', { name: 'Remove Kyiv (metric)' }));
    await act(async () => {
      pending.resolve(weatherWith(10));
      await pending.promise;
    });

    expect(signal?.aborted).toBe(true);
    expect(saved().getByText('No saved locations yet.')).toBeInTheDocument();
    expect(saved().queryByRole('alert')).not.toBeInTheDocument();
    expect(saved().queryByRole('heading', { name: 'Kyiv' })).not.toBeInTheDocument();
  });
});

describe('Saved locations: item without weather', () => {
  it('shows only the name when there is no cached weather', () => {
    preload({ ...KYIV_SAVED, status: 'idle', weather: undefined });
    render(<App />);

    const kyiv = within(saved().getByRole('listitem', { name: 'Kyiv (metric)' }));
    expect(kyiv.getByRole('heading', { name: 'Kyiv' })).toBeInTheDocument();
    expect(kyiv.queryByText(/°C/u)).not.toBeInTheDocument();
  });
});
