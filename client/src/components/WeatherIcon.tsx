/**
 * Maps our normalized icon keys (see server/src/weatherCodes.ts) to emoji
 * glyphs. Emoji keep the project dependency-free (no icon font/SVG set to
 * install) while still reading clearly at small sizes.
 */
const ICONS: Record<string, string> = {
  clear: '☀️',
  'partly-cloudy': '⛅',
  cloudy: '☁️',
  fog: '🌫️',
  drizzle: '🌦️',
  sleet: '🌨️',
  rain: '🌧️',
  snow: '❄️',
  thunder: '⛈️',
  unknown: '🌡️',
};

const NIGHT_OVERRIDES: Record<string, string> = {
  clear: '🌙',
  'partly-cloudy': '🌙',
};

interface Props {
  icon: string;
  isDay?: boolean;
  className?: string;
}

export function WeatherIcon({ icon, isDay = true, className }: Props) {
  const glyph = (!isDay && NIGHT_OVERRIDES[icon]) || ICONS[icon] || ICONS.unknown;
  return (
    <span className={className} role="img" aria-label={icon}>
      {glyph}
    </span>
  );
}
