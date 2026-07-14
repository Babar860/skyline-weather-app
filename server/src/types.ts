/** Shape returned by Open-Meteo's geocoding endpoint (fields we care about). */
export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
  timezone: string;
}

/** Normalized JSON contract the frontend consumes. Fully provider-agnostic. */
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

/** Discriminated error type so the route layer can pick the right HTTP status. */
export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}
