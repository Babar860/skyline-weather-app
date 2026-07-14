import dotenv from 'dotenv';

dotenv.config();

/**
 * Centralized, typed access to environment configuration.
 * Nothing here requires secrets -- Open-Meteo is fully keyless -- but reading
 * config through one module makes it trivial to swap providers later.
 */
export const config = {
  port: Number(process.env.PORT) || 4000,
  apiBaseUrl: process.env.API_BASE_URL || 'https://api.open-meteo.com',
  geocodingApiBaseUrl:
    process.env.GEOCODING_API_BASE_URL || 'https://geocoding-api.open-meteo.com',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
};
