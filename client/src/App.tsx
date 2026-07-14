import { useState } from 'react';
import { CurrentConditions } from './components/CurrentConditions';
import { DailyForecast } from './components/DailyForecast';
import { EmptyState } from './components/EmptyState';
import { ErrorState } from './components/ErrorState';
import { HourlyForecast } from './components/HourlyForecast';
import { LoadingState } from './components/LoadingState';
import { SearchBar } from './components/SearchBar';
import { useWeather } from './useWeather';

export default function App() {
  const [query, setQuery] = useState('');
  const { data, loading, error } = useWeather(query);

  return (
    <div className="min-h-full bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900">
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-8 px-4 py-16">
        <header className="flex flex-col items-center gap-1">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-100">Skyline</h1>
          <p className="text-sm text-slate-500">Weather, without the clutter.</p>
        </header>

        <SearchBar value={query} onChange={setQuery} />

        {!query.trim() && !data && <EmptyState />}
        {loading && <LoadingState />}
        {error && !loading && <ErrorState message={error} />}

        {data && !loading && !error && (
          <div className="flex w-full flex-col items-center gap-10">
            <CurrentConditions data={data} />
            <HourlyForecast hours={data.hourly} temperatureUnit={data.units.temperature} />
            <DailyForecast days={data.daily} temperatureUnit={data.units.temperature} />
          </div>
        )}

        <footer className="pt-8 text-xs text-slate-600">
          Data via Open-Meteo, proxied through our own API.
        </footer>
      </div>
    </div>
  );
}
