import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, fahrenheitToCelsius, fetchWeather, geocode } from './api';

const fetchMock = vi.fn<typeof fetch>();

const KYIV = { name: 'Kyiv', latitude: 50.45, longitude: 30.52 };

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function currentResponse(temperature: number): Response {
  return jsonResponse({
    current: { temperature_2m: temperature, weather_code: 3 },
  });
}

function requestedUrl(): URL {
  return new URL(String(fetchMock.mock.lastCall?.[0]));
}

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('fahrenheitToCelsius', () => {
  it('converts known reference points', () => {
    expect(fahrenheitToCelsius(212)).toBe(100);
    expect(fahrenheitToCelsius(32)).toBe(0);
    expect(fahrenheitToCelsius(-40)).toBe(-40);
  });
});

describe('geocode: results', () => {
  it('returns the first result and sends the city in the query', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ results: [{ ...KYIV, country: 'Ukraine' }] }));

    await expect(geocode('Kyiv')).resolves.toEqual(KYIV);
    expect(requestedUrl().searchParams.get('name')).toBe('Kyiv');
  });

  describe('api: cancellation while reading the body', () => {
    it('rethrows the original abort error instead of ApiError', async () => {
      const controller = new AbortController();
      const abortError = new DOMException('Aborted', 'AbortError');
      const response = jsonResponse({ results: [] });
      vi.spyOn(response, 'json').mockImplementation(() => {
        controller.abort();
        return Promise.reject(abortError);
      });
      fetchMock.mockResolvedValue(response);

      await expect(geocode('Kyiv', controller.signal)).rejects.toBe(abortError);
    });
  });

  it('returns null when the API has no results', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ generationtime_ms: 0.5 }));
    await expect(geocode('Xyzzy')).resolves.toBeNull();
  });

  it('returns null for an empty results array', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ results: [] }));
    await expect(geocode('Xyzzy')).resolves.toBeNull();
  });
});

describe('geocode: errors and cancellation', () => {
  it('throws ApiError with the status on HTTP 500', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ error: true }, 500));
    await expect(geocode('Kyiv')).rejects.toMatchObject({
      name: 'ApiError',
      status: 500,
    });
  });

  it('throws ApiError on an unexpected response shape', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ results: [{ name: 'Kyiv' }] }));
    await expect(geocode('Kyiv')).rejects.toBeInstanceOf(ApiError);
  });

  it('passes the AbortSignal to fetch', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ results: [] }));
    const controller = new AbortController();

    await geocode('Kyiv', controller.signal);

    expect(fetchMock).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ signal: controller.signal }),
    );
  });
});

describe('fetchWeather: units', () => {
  it('requests Fahrenheit for imperial and stores the value in Celsius', async () => {
    fetchMock.mockResolvedValue(currentResponse(212));

    const weather = await fetchWeather(KYIV.latitude, KYIV.longitude, 'imperial');

    expect(requestedUrl().searchParams.get('temperature_unit')).toBe('fahrenheit');
    expect(weather.tempC).toBe(100);
    expect(weather.code).toBe(3);
  });

  it('keeps Celsius as is for metric', async () => {
    fetchMock.mockResolvedValue(currentResponse(21.5));

    const weather = await fetchWeather(KYIV.latitude, KYIV.longitude, 'metric');

    expect(requestedUrl().searchParams.get('temperature_unit')).toBe('celsius');
    expect(weather.tempC).toBe(21.5);
  });
});

describe('fetchWeather: metadata, errors and cancellation', () => {
  it('sets fetchedAt to the current time', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-13T12:00:00Z'));
    fetchMock.mockResolvedValue(currentResponse(10));

    const weather = await fetchWeather(0, 0, 'metric');

    expect(weather.fetchedAt).toBe(Date.parse('2026-12-13T12:00:00Z'));
  });

  it('throws ApiError when `current` is missing', async () => {
    fetchMock.mockResolvedValue(jsonResponse({}));
    await expect(fetchWeather(0, 0, 'metric')).rejects.toBeInstanceOf(ApiError);
  });

  it('passes the AbortSignal to fetch', async () => {
    fetchMock.mockResolvedValue(currentResponse(10));
    const controller = new AbortController();

    await fetchWeather(0, 0, 'metric', controller.signal);

    expect(fetchMock).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ signal: controller.signal }),
    );
  });
});

describe('api: malformed responses', () => {
  it('throws ApiError when a 200 response is not JSON', async () => {
    fetchMock.mockResolvedValue(new Response('<html>Wi-Fi login</html>', { status: 200 }));
    await expect(geocode('Kyiv')).rejects.toBeInstanceOf(ApiError);
  });

  it('throws ApiError when the geocoding body is not an object', async () => {
    fetchMock.mockResolvedValue(jsonResponse('oops'));
    await expect(geocode('Kyiv')).rejects.toBeInstanceOf(ApiError);
  });

  it('throws ApiError when `results` is not an array', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ results: 'Kyiv' }));
    await expect(geocode('Kyiv')).rejects.toBeInstanceOf(ApiError);
  });

  it('throws ApiError when the temperature is not a number', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        current: { temperature_2m: '10', weather_code: 3 },
      }),
    );
    await expect(fetchWeather(0, 0, 'metric')).rejects.toBeInstanceOf(ApiError);
  });
});

describe('api: cancellation while reading the body', () => {
  it('rethrows the original abort error instead of ApiError', async () => {
    const controller = new AbortController();
    const abortError = new DOMException('Aborted', 'AbortError');
    const response = jsonResponse({ results: [] });
    vi.spyOn(response, 'json').mockImplementation(() => {
      controller.abort();
      return Promise.reject(abortError);
    });
    fetchMock.mockResolvedValue(response);

    await expect(geocode('Kyiv', controller.signal)).rejects.toBe(abortError);
  });
});
