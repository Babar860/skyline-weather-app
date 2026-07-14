import { WeatherResponse } from '../types';
import { WeatherIcon } from './WeatherIcon';

interface Props {
  data: WeatherResponse;
}

export function CurrentConditions({ data }: Props) {
  const { location, current, units } = data;

  return (
    <div className="w-full max-w-md text-center">
      <p className="text-lg font-medium text-slate-200">
        {location.name}
        {location.region ? `, ${location.region}` : ''}
      </p>
      {location.country && <p className="text-sm text-slate-500">{location.country}</p>}

      <div className="mt-4 flex items-center justify-center gap-4">
        <WeatherIcon icon={current.icon} isDay={current.isDay} className="text-6xl" />
        <span className="text-8xl font-light tracking-tight text-slate-50">
          {Math.round(current.temperature)}
          <span className="align-top text-3xl font-light text-slate-400">
            {units.temperature}
          </span>
        </span>
      </div>

      <p className="mt-1 text-base text-slate-300">{current.conditionText}</p>
      <p className="text-sm text-slate-500">
        Feels like {Math.round(current.feelsLike)}
        {units.temperature}
      </p>

      <div className="mx-auto mt-6 grid max-w-xs grid-cols-2 gap-4 text-sm">
        <div className="rounded-xl bg-slate-900/60 px-4 py-3">
          <p className="text-slate-500">Humidity</p>
          <p className="mt-1 text-lg font-medium text-slate-100">
            {current.humidity}
            {units.humidity}
          </p>
        </div>
        <div className="rounded-xl bg-slate-900/60 px-4 py-3">
          <p className="text-slate-500">Wind</p>
          <p className="mt-1 text-lg font-medium text-slate-100">
            {Math.round(current.windSpeed)} {units.windSpeed}
          </p>
        </div>
      </div>
    </div>
  );
}
