# Skyline

A small, clean full-stack weather app. Search any city, see current
conditions, a 24-hour hourly strip, and a 7-day forecast — all backed by
[Open-Meteo](https://open-meteo.com), a free weather API that requires no
API key and no signup.

## Why Open-Meteo

Most weather APIs (OpenWeatherMap, Tomorrow.io, AccuWeather, ...) require
creating an account, verifying an email, and generating an API key before
you can make a single request. For a demo project meant to be cloned and
run in minutes, that's friction with no payoff. Open-Meteo:

- Needs **no API key, no signup, no payment details** — `npm install && npm run dev` and it works.
- Is free for non-commercial use at generous rate limits.
- Offers a genuinely good data set: current conditions, hourly, and daily
  forecasts, plus a separate free geocoding endpoint for turning a city name
  into coordinates.
- Returns plain JSON with numeric [WMO weather codes](https://open-meteo.com/en/docs)
  rather than a proprietary icon set, which made it easy to normalize into
  our own response shape.

## Architecture

```
┌─────────────────────┐        ┌───────────────────────┐        ┌──────────────────────────┐
│                      │        │                       │        │                          │
│   React Client       │  GET   │   Express Server       │  GET   │   Open-Meteo APIs         │
│   (Vite + Tailwind)  │ ─────▶ │   /api/weather?city=.. │ ─────▶ │   geocoding-api.open-     │
│                      │ /api/  │                       │ 2 calls│   meteo.com/v1/search      │
│   - SearchBar        │ weather│   1. geocode city      │        │   api.open-meteo.com/     │
│   - CurrentConditions│ ◀───── │   2. fetch forecast     │ ◀───── │   v1/forecast              │
│   - HourlyForecast    │  JSON  │   3. normalize response │  JSON  │                          │
│   - DailyForecast     │        │                       │        │                          │
│                      │        │                       │        │                          │
└─────────────────────┘        └───────────────────────┘        └──────────────────────────┘
       :5173 (dev)                     :4000 (dev)

The client NEVER talks to Open-Meteo directly. It only ever calls our own
/api/weather endpoint, which acts as a proxy + aggregator: it makes two
upstream calls (geocode, then forecast), reshapes the combined result into
one normalized JSON contract, and hands that single shape back down.
```

### Why a server at all, if there's no key to hide?

Two reasons this project still keeps a backend rather than calling
Open-Meteo straight from the browser:

1. **It's the honest shape of a real integration.** Almost every weather
   API you'd actually ship with *does* require a key, so this mirrors that
   architecture — swapping in a paid provider later means changing
   `server/src/openMeteoClient.ts`, not touching the client at all.
2. **Normalization.** Open-Meteo's geocoding and forecast responses are two
   separate calls with their own shapes (parallel arrays, numeric weather
   codes). The server merges and reshapes them into one clean contract
   (`WeatherResponse`) so the frontend never deals with raw upstream JSON.

## Project layout

```
skyline/
├── server/                  Express + TypeScript API
│   ├── src/
│   │   ├── index.ts          App entrypoint, middleware, error handler wiring
│   │   ├── config.ts         Typed env var access
│   │   ├── types.ts          WeatherResponse contract + ApiError
│   │   ├── weatherCodes.ts   WMO code -> { text, icon } lookup
│   │   ├── openMeteoClient.ts  Fetch wrappers for geocoding + forecast, with timeout handling
│   │   ├── normalize.ts      Raw Open-Meteo payload -> normalized WeatherResponse
│   │   ├── errorHandler.ts   Central Express error handler
│   │   └── routes/weather.ts  GET /api/weather?city=...
│   ├── .env.example
│   └── package.json
│
├── client/                   React + TypeScript + Tailwind (Vite)
│   ├── src/
│   │   ├── App.tsx            Top-level layout / state wiring
│   │   ├── api.ts             fetchWeather() -- the ONLY fetch call in the app
│   │   ├── useWeather.ts      Debounce + fetch + loading/error state hook
│   │   ├── useDebouncedValue.ts
│   │   ├── types.ts           Mirrors the server's WeatherResponse shape
│   │   └── components/
│   │       ├── SearchBar.tsx
│   │       ├── CurrentConditions.tsx
│   │       ├── HourlyForecast.tsx
│   │       ├── DailyForecast.tsx
│   │       ├── WeatherIcon.tsx
│   │       ├── LoadingState.tsx
│   │       ├── ErrorState.tsx
│   │       └── EmptyState.tsx
│   ├── .env.example
│   └── package.json
│
├── render.yaml               Deployment config (Render: web service + static site)
└── README.md
```

## Setup

Requires Node.js 18+ (native `fetch` support).

### 1. Backend

```bash
cd server
cp .env.example .env      # defaults work as-is, no key needed
npm install
npm run dev                # starts on http://localhost:4000
```

### 2. Frontend

In a second terminal:

```bash
cd client
cp .env.example .env      # defaults work as-is
npm install
npm run dev                # starts on http://localhost:5173
```

Open `http://localhost:5173`, type a city name, and the debounced search
will call the backend automatically once you pause typing.

### Production build

```bash
# server
cd server && npm run build && npm start

# client
cd client && npm run build && npm run preview
```

## API

### `GET /api/weather?city=<name>`

Returns a normalized JSON payload:

```jsonc
{
  "location": { "name": "Lahore", "region": "Punjab", "country": "Pakistan", "latitude": 31.55, "longitude": 74.34, "timezone": "Asia/Karachi" },
  "current": { "temperature": 33.2, "feelsLike": 36.1, "humidity": 41, "windSpeed": 12.4, "windDirection": 210, "isDay": true, "conditionCode": 1, "conditionText": "Mainly clear", "icon": "partly-cloudy", "observedAt": "2026-07-14T14:00" },
  "hourly": [ { "time": "2026-07-14T14:00", "temperature": 33.2, "conditionCode": 1, "conditionText": "Mainly clear", "icon": "partly-cloudy", "precipitationProbability": 5, "isDay": true }, /* ...24 entries */ ],
  "daily": [ { "date": "2026-07-14", "high": 38.4, "low": 26.1, "conditionCode": 2, "conditionText": "Partly cloudy", "icon": "partly-cloudy", "precipitationProbability": 10 }, /* ...7 entries */ ],
  "units": { "temperature": "°C", "windSpeed": "km/h", "humidity": "%" }
}
```

Error responses (`{ "error": "..." }`) with appropriate status codes:

| Status | Cause |
| --- | --- |
| 400 | Missing/empty/too-long `city` query param |
| 404 | Geocoding found no matching city |
| 502 | Upstream Open-Meteo request failed |
| 504 | Upstream Open-Meteo request timed out (8s) |

## Design notes

- **7-day bars are scaled to the week's min/max, not 0.** A day's bar is
  positioned at `(low - weekLow) / (weekHigh - weekLow)` and sized at
  `(high - low) / (weekHigh - weekLow)`. This means a mild week (say 18–26°C)
  fills the same visual width as a hot week (30–42°C) — the shape of the
  week is legible either way, rather than every bar being squeezed into the
  top of an absolute 0–40° scale.
- **Hourly window is "next 24 hours from now," not "next 24 array entries
  from midnight."** Open-Meteo's hourly arrays start at local midnight; the
  server finds the index matching the current hour and slices from there.
- **The main temperature uses a light font weight** (`font-light` in
  Tailwind) deliberately, for a calmer, more editorial feel than the bold
  numerals most weather apps default to.
- **No database.** The app is fully stateless — every request re-fetches
  from Open-Meteo. For a real product you'd add a short-lived cache
  (in-memory or Redis) keyed by rounded lat/lon to cut upstream calls, but
  that's an optimization, not a requirement, for a project this size.

## Deployment

`render.yaml` in the project root defines two services for
[Render](https://render.com):

- `skyline-server` — a Node web service running the Express API.
- `skyline-client` — a static site serving the Vite build, with a rewrite
  so `/api/*` proxies to the server service.

Deploy by connecting the repo to Render and using "New +" → "Blueprint",
pointing at this `render.yaml`. No environment secrets are required.
