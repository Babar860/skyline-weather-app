/**
 * Open-Meteo returns WMO weather interpretation codes (integers), not text.
 * This table maps each code to a human-readable label and a compact icon
 * key the frontend uses to pick an SVG/emoji glyph.
 * Reference: https://open-meteo.com/en/docs (WMO Weather interpretation codes)
 */
interface CodeInfo {
  text: string;
  icon: string;
}

const CODE_MAP: Record<number, CodeInfo> = {
  0: { text: 'Clear sky', icon: 'clear' },
  1: { text: 'Mainly clear', icon: 'partly-cloudy' },
  2: { text: 'Partly cloudy', icon: 'partly-cloudy' },
  3: { text: 'Overcast', icon: 'cloudy' },
  45: { text: 'Fog', icon: 'fog' },
  48: { text: 'Depositing rime fog', icon: 'fog' },
  51: { text: 'Light drizzle', icon: 'drizzle' },
  53: { text: 'Moderate drizzle', icon: 'drizzle' },
  55: { text: 'Dense drizzle', icon: 'drizzle' },
  56: { text: 'Light freezing drizzle', icon: 'sleet' },
  57: { text: 'Dense freezing drizzle', icon: 'sleet' },
  61: { text: 'Slight rain', icon: 'rain' },
  63: { text: 'Moderate rain', icon: 'rain' },
  65: { text: 'Heavy rain', icon: 'rain' },
  66: { text: 'Light freezing rain', icon: 'sleet' },
  67: { text: 'Heavy freezing rain', icon: 'sleet' },
  71: { text: 'Slight snow fall', icon: 'snow' },
  73: { text: 'Moderate snow fall', icon: 'snow' },
  75: { text: 'Heavy snow fall', icon: 'snow' },
  77: { text: 'Snow grains', icon: 'snow' },
  80: { text: 'Slight rain showers', icon: 'rain' },
  81: { text: 'Moderate rain showers', icon: 'rain' },
  82: { text: 'Violent rain showers', icon: 'rain' },
  85: { text: 'Slight snow showers', icon: 'snow' },
  86: { text: 'Heavy snow showers', icon: 'snow' },
  95: { text: 'Thunderstorm', icon: 'thunder' },
  96: { text: 'Thunderstorm with slight hail', icon: 'thunder' },
  99: { text: 'Thunderstorm with heavy hail', icon: 'thunder' },
};

export function describeWeatherCode(code: number): { text: string; icon: string } {
  return CODE_MAP[code] ?? { text: 'Unknown', icon: 'unknown' };
}
