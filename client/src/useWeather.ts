import { useEffect, useRef, useState } from 'react';
import { fetchWeather, WeatherApiError } from './api';
import { useDebouncedValue } from './useDebouncedValue';
import { WeatherResponse } from './types';

interface WeatherState {
  data: WeatherResponse | null;
  loading: boolean;
  error: string | null;
}

const DEBOUNCE_MS = 500;

/**
 * Debounces the raw search text, then fetches from our backend whenever the
 * settled query changes. Cancels in-flight requests on the way out so a fast
 * typist never sees a stale response race past a newer one.
 */
export function useWeather(query: string) {
  const debouncedQuery = useDebouncedValue(query.trim(), DEBOUNCE_MS);
  const [state, setState] = useState<WeatherState>({ data: null, loading: false, error: null });
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!debouncedQuery) {
      setState({ data: null, loading: false, error: null });
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setState((prev) => ({ ...prev, loading: true, error: null }));

    fetchWeather(debouncedQuery, controller.signal)
      .then((data) => setState({ data, loading: false, error: null }))
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        const message = err instanceof WeatherApiError ? err.message : 'Something went wrong.';
        setState({ data: null, loading: false, error: message });
      });

    return () => controller.abort();
  }, [debouncedQuery]);

  return state;
}
