import { describeWeatherCode } from './weatherCodes';
import { ForecastApiResponse } from './openMeteoClient';
import { DailyPoint, GeocodingResult, HourlyPoint, WeatherResponse } from './types';

/**
 * Converts Open-Meteo's parallel-array response shape into the normalized,
 * provider-agnostic WeatherResponse the frontend consumes. This is the one
 * place that knows about Open-Meteo's field names -- if we ever swapped
 * providers, only this file (plus openMeteoClient.ts) would need to change.
 */
export function normalizeWeather(
  place: GeocodingResult,
  forecast: ForecastApiResponse
): WeatherResponse {
  const currentDesc = describeWeatherCode(forecast.current.weather_code);

  const hourly: HourlyPoint[] = buildNext24Hours(forecast);

  const daily: DailyPoint[] = forecast.daily.time.map((date, i) => {
    const desc = describeWeatherCode(forecast.daily.weather_code[i]);
    return {
      date,
      high: round1(forecast.daily.temperature_2m_max[i]),
      low: round1(forecast.daily.temperature_2m_min[i]),
      conditionCode: forecast.daily.weather_code[i],
      conditionText: desc.text,
      icon: desc.icon,
      precipitationProbability: forecast.daily.precipitation_probability_max[i] ?? 0,
    };
  });

  return {
    location: {
      name: place.name,
      region: place.admin1,
      country: place.country,
      latitude: place.latitude,
      longitude: place.longitude,
      timezone: forecast.timezone,
    },
    current: {
      temperature: round1(forecast.current.temperature_2m),
      feelsLike: round1(forecast.current.apparent_temperature),
      humidity: forecast.current.relative_humidity_2m,
      windSpeed: round1(forecast.current.wind_speed_10m),
      windDirection: forecast.current.wind_direction_10m,
      isDay: forecast.current.is_day === 1,
      conditionCode: forecast.current.weather_code,
      conditionText: currentDesc.text,
      icon: currentDesc.icon,
      observedAt: forecast.current.time,
    },
    hourly,
    daily,
    units: {
      temperature: '°C',
      windSpeed: 'km/h',
      humidity: '%',
    },
  };
}

/**
 * Open-Meteo's hourly arrays start at midnight of the current day, not "now".
 * We find the index matching the current hour and slice the next 24 from
 * there so the frontend gets a true "next 24 hours" window.
 */
function buildNext24Hours(forecast: ForecastApiResponse): HourlyPoint[] {
  const { hourly, current } = forecast;
  const startIndex = Math.max(
    0,
    hourly.time.findIndex((t) => t >= current.time)
  );
  const endIndex = Math.min(hourly.time.length, startIndex + 24);

  const points: HourlyPoint[] = [];
  for (let i = startIndex; i < endIndex; i++) {
    const desc = describeWeatherCode(hourly.weather_code[i]);
    points.push({
      time: hourly.time[i],
      temperature: round1(hourly.temperature_2m[i]),
      conditionCode: hourly.weather_code[i],
      conditionText: desc.text,
      icon: desc.icon,
      precipitationProbability: hourly.precipitation_probability[i] ?? 0,
      isDay: hourly.is_day[i] === 1,
    });
  }
  return points;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}
