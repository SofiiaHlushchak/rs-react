import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchWeather, geocode, type GeoResult, type Weather } from './api';
import { App } from './App';
import type { Units } from './types';

vi.mock('./api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./api')>()),
  geocode: vi.fn(),
  fetchWeather: vi.fn(),
}));

const geocodeMock = vi.mocked(geocode);
const fetchWeatherMock = vi.mocked(fetchWeather);

const KYIV: GeoResult = { name: 'Kyiv', latitude: 50.45, longitude: 30.52 };
const LVIV: GeoResult = { name: 'Lviv', latitude: 49.84, longitude: 24.03 };

function weatherWith(tempC: number): Weather {
  return { tempC, code: 3, fetchedAt: 1 };
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((res) => {
    resolve = res;
  });
  return { promise, resolve };
}

async function searchFor(city: string, units: Units = 'metric') {
  const user = userEvent.setup();
  const cityInput = screen.getByLabelText('City');
  await user.clear(cityInput);
  await user.type(cityInput, city);
  await user.selectOptions(screen.getByLabelText('Units'), units);
  await user.click(screen.getByRole('button', { name: 'Search' }));
}

function results() {
  return within(screen.getByRole('region', { name: 'Results' }));
}

afterEach(() => {
  vi.resetAllMocks();
  vi.restoreAllMocks();
});

describe('App: idle and success', () => {
  it('shows the idle hint and does not fetch before the first search', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Weather Dashboard' })).toBeInTheDocument();
    expect(results().getByText('Search for a city to see the weather.')).toBeInTheDocument();
    expect(geocodeMock).not.toHaveBeenCalled();
  });

  it('shows loading, then the weather in Celsius', async () => {
    const place = deferred<GeoResult | null>();
    geocodeMock.mockReturnValue(place.promise);
    fetchWeatherMock.mockResolvedValue(weatherWith(3));
    render(<App />);

    await searchFor('Kyiv');
    expect(results().getByRole('status')).toHaveTextContent('Loading');

    await act(async () => {
      place.resolve(KYIV);
      await place.promise;
    });
    expect(await results().findByRole('heading', { name: 'Kyiv' })).toBeInTheDocument();
    expect(results().getByText('3°C')).toBeInTheDocument();
    expect(results().queryByRole('status')).not.toBeInTheDocument();
  });

  it('requests the selected units and shows Fahrenheit', async () => {
    geocodeMock.mockResolvedValue(KYIV);
    fetchWeatherMock.mockResolvedValue(weatherWith(100));
    render(<App />);

    await searchFor('Kyiv', 'imperial');

    expect(await results().findByText('212°F')).toBeInTheDocument();
    expect(fetchWeatherMock).toHaveBeenCalledWith(
      KYIV.latitude,
      KYIV.longitude,
      'imperial',
      expect.any(AbortSignal),
    );
  });
});

describe('App: errors', () => {
  it('shows "not found" without fetching the weather', async () => {
    geocodeMock.mockResolvedValue(null);
    render(<App />);

    await searchFor('Atlantis');

    expect(await results().findByRole('alert')).toHaveTextContent('City "Atlantis" not found.');
    expect(fetchWeatherMock).not.toHaveBeenCalled();
  });

  it('shows a readable message on a network error and keeps the console clean', async () => {
    const consoleError = vi.spyOn(console, 'error');
    geocodeMock.mockRejectedValue(new TypeError('Failed to fetch'));
    render(<App />);

    await searchFor('Kyiv');

    expect(await results().findByRole('alert')).toHaveTextContent("Couldn't load the weather");
    expect(consoleError).not.toHaveBeenCalled();
  });
});

describe('App: cancellation', () => {
  it('never shows a stale result when an older response arrives last', async () => {
    const kyivPlace = deferred<GeoResult | null>();
    geocodeMock.mockImplementation((city) =>
      city === 'Kyiv' ? kyivPlace.promise : Promise.resolve(LVIV),
    );
    fetchWeatherMock.mockImplementation((latitude) =>
      Promise.resolve(weatherWith(latitude === KYIV.latitude ? 3 : 10)),
    );
    render(<App />);

    await searchFor('Kyiv');
    await searchFor('Lviv');
    expect(await results().findByRole('heading', { name: 'Lviv' })).toBeInTheDocument();

    await act(async () => {
      kyivPlace.resolve(KYIV);
      await kyivPlace.promise;
    });
    await waitFor(() => expect(fetchWeatherMock).toHaveBeenCalledTimes(2));

    expect(results().getByRole('heading', { name: 'Lviv' })).toBeInTheDocument();
    expect(results().queryByRole('heading', { name: 'Kyiv' })).not.toBeInTheDocument();
    const kyivCall = geocodeMock.mock.calls.find(([city]) => city === 'Kyiv');
    expect(kyivCall?.[1]?.aborted).toBe(true);
  });

  it('aborts the pending request on unmount', async () => {
    geocodeMock.mockReturnValue(new Promise(() => {}));
    const { unmount } = render(<App />);

    await searchFor('Kyiv');
    const signal = geocodeMock.mock.lastCall?.[1];
    unmount();

    expect(signal?.aborted).toBe(true);
  });
});
