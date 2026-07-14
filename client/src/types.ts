/**
 * Mirrors the server's normalized WeatherResponse contract
 * (server/src/types.ts). Kept as a separate copy rather than a shared
 * package to keep this a simple two-folder project -- if this grew into a
 * monorepo, this is the type that would move into a shared package.
 */
export interface WeatherResponse {
  location: {
    name: string;
    region?: string;
    country?: string;
    latitude: number;
    longitude: number;
    timezone: string;
  };
  current: {
    temperature: number;
    feelsLike: number;
    humidity: number;
    windSpeed: number;
    windDirection: number;
    isDay: boolean;
    conditionCode: number;
    conditionText: string;
    icon: string;
    observedAt: string;
  };
  hourly: HourlyPoint[];
  daily: DailyPoint[];
  units: {
    temperature: string;
    windSpeed: string;
    humidity: string;
  };
}

export interface HourlyPoint {
  time: string;
  temperature: number;
  conditionCode: number;
  conditionText: string;
  icon: string;
  precipitationProbability: number;
  isDay: boolean;
}

export interface DailyPoint {
  date: string;
  high: number;
  low: number;
  conditionCode: number;
  conditionText: string;
  icon: string;
  precipitationProbability: number;
}
