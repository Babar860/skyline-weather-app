import { HourlyPoint } from '../types';
import { WeatherIcon } from './WeatherIcon';

interface Props {
  hours: HourlyPoint[];
  temperatureUnit: string;
}

function formatHour(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString(undefined, { hour: 'numeric' });
}

export function HourlyForecast({ hours, temperatureUnit }: Props) {
  if (hours.length === 0) return null;

  return (
    <section className="w-full max-w-2xl">
      <h2 className="mb-3 text-sm font-medium uppercase tracking-wide text-slate-500">
        Next 24 hours
      </h2>
      <div className="scrollbar-thin flex gap-4 overflow-x-auto rounded-2xl bg-slate-900/60 px-4 py-4">
        {hours.map((h, i) => (
          <div
            key={h.time}
            className="flex min-w-[64px] flex-shrink-0 flex-col items-center gap-2 text-center"
          >
            <span className="text-xs text-slate-500">{i === 0 ? 'Now' : formatHour(h.time)}</span>
            <WeatherIcon icon={h.icon} isDay={h.isDay} className="text-2xl" />
            <span className="text-sm font-medium text-slate-100">
              {Math.round(h.temperature)}
              {temperatureUnit}
            </span>
            {h.precipitationProbability > 0 && (
              <span className="text-[11px] text-sky-400">{h.precipitationProbability}%</span>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
