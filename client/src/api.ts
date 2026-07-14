import { WeatherResponse } from './types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export class WeatherApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = 'WeatherApiError';
    this.status = status;
  }
}

/**
 * The ONLY network call the frontend makes. Everything goes through our own
 * backend, which in turn talks to Open-Meteo -- the client never sees or
 * needs an upstream key.
 */
export async function fetchWeather(
  city: string,
  signal?: AbortSignal
): Promise<WeatherResponse> {
  const url = `${API_BASE_URL}/weather?city=${encodeURIComponent(city)}`;

  let res: Response;
  try {
    res = await fetch(url, { signal });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    throw new WeatherApiError('Could not reach the weather server. Check your connection.');
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.error) message = body.error;
    } catch {
      // response wasn't JSON -- keep the generic message
    }
    throw new WeatherApiError(message, res.status);
  }

  return (await res.json()) as WeatherResponse;
}
