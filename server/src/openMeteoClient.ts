import { config } from './config';
import { ApiError, GeocodingResult } from './types';

const REQUEST_TIMEOUT_MS = 8000;

/**
 * Thin fetch wrapper: adds a timeout and turns network/HTTP failures into
 * ApiError so the route layer can respond with a sane status + message
 * instead of leaking a raw fetch/axios error to the client.
 */
async function fetchJson<T>(url: string, timeoutLabel: string): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new ApiError(`Upstream ${timeoutLabel} request failed (${res.status})`, 502);
    }
    return (await res.json()) as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err instanceof Error && err.name === 'AbortError') {
      throw new ApiError(`${timeoutLabel} request timed out`, 504);
    }
    throw new ApiError(`${timeoutLabel} request failed`, 502);
  } finally {
    clearTimeout(timeout);
  }
}

interface GeocodingApiResponse {
  results?: GeocodingResult[];
}

/**
 * Resolves a free-text city name to coordinates via Open-Meteo's geocoding
 * endpoint. Returns null (not throw) when nothing matches, so the caller can
 * produce a clean "city not found" 404 rather than a generic 500.
 */
export async function geocodeCity(city: string): Promise<GeocodingResult | null> {
  const url = new URL('/v1/search', config.geocodingApiBaseUrl);
  url.searchParams.set('name', city);
  url.searchParams.set('count', '1');
  url.searchParams.set('language', 'en');
  url.searchParams.set('format', 'json');

  const data = await fetchJson<GeocodingApiResponse>(url.toString(), 'Geocoding');
  const first = data.results?.[0];
  return first ?? null;
}

export interface ForecastApiResponse {
  current: {
    time: string;
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    weather_code: number;
    is_day: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    weather_code: number[];
    precipitation_probability: number[];
    is_day: number[];
  };
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    weather_code: number[];
    precipitation_probability_max: number[];
  };
  timezone: string;
}

/**
 * Pulls current conditions + hourly (48h, we slice to next 24) + 7-day
 * forecast in a single Open-Meteo call using the `current`/`hourly`/`daily`
 * parameter groups.
 */
export async function fetchForecast(
  latitude: number,
  longitude: number
): Promise<ForecastApiResponse> {
  const url = new URL('/v1/forecast', config.apiBaseUrl);
  url.searchParams.set('latitude', String(latitude));
  url.searchParams.set('longitude', String(longitude));
  url.searchParams.set(
    'current',
    [
      'temperature_2m',
      'apparent_temperature',
      'relative_humidity_2m',
      'wind_speed_10m',
      'wind_direction_10m',
      'weather_code',
      'is_day',
    ].join(',')
  );
  url.searchParams.set(
    'hourly',
    ['temperature_2m', 'weather_code', 'precipitation_probability', 'is_day'].join(',')
  );
  url.searchParams.set(
    'daily',
    [
      'temperature_2m_max',
      'temperature_2m_min',
      'weather_code',
      'precipitation_probability_max',
    ].join(',')
  );
  url.searchParams.set('timezone', 'auto');
  url.searchParams.set('forecast_days', '7');

  return fetchJson<ForecastApiResponse>(url.toString(), 'Forecast');
}
