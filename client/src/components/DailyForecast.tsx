import { DailyPoint } from '../types';
import { WeatherIcon } from './WeatherIcon';

interface Props {
  days: DailyPoint[];
  temperatureUnit: string;
}

function formatDay(iso: string, index: number): string {
  if (index === 0) return 'Today';
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString(undefined, { weekday: 'short' });
}

/**
 * Renders each day's high/low as a floating bar positioned and sized
 * relative to the WEEK's min/max -- not an absolute 0-based scale. A 5-30C
 * week reads across the full bar width; a single hot outlier doesn't
 * flatten every other day's bar into a sliver.
 */
export function DailyForecast({ days, temperatureUnit }: Props) {
  if (days.length === 0) return null;

  const weekLow = Math.min(...days.map((d) => d.low));
  const weekHigh = Math.max(...days.map((d) => d.high));
  const range = Math.max(weekHigh - weekLow, 1); // avoid div-by-zero on a flat week

  return (
    <section className="w-full max-w-2xl">
      <h2 className="mb-3 text-sm font-medium uppercase tracking-wide text-slate-500">
        7-day forecast
      </h2>
      <div className="flex flex-col divide-y divide-slate-800 rounded-2xl bg-slate-900/60 px-4">
        {days.map((d, i) => {
          const leftPct = ((d.low - weekLow) / range) * 100;
          const widthPct = ((d.high - d.low) / range) * 100;

          return (
            <div key={d.date} className="grid grid-cols-[3rem_1.75rem_1fr_auto] items-center gap-3 py-3">
              <span className="text-sm text-slate-300">{formatDay(d.date, i)}</span>
              <WeatherIcon icon={d.icon} className="text-xl" />
              <div className="relative h-1.5 rounded-full bg-slate-800">
                <div
                  className="absolute h-1.5 rounded-full bg-gradient-to-r from-sky-500 to-amber-400"
                  style={{ left: `${leftPct}%`, width: `${Math.max(widthPct, 4)}%` }}
                />
              </div>
              <span className="text-sm text-slate-400">
                <span className="font-medium text-slate-100">{Math.round(d.high)}°</span>
                {' / '}
                {Math.round(d.low)}
                {temperatureUnit}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
