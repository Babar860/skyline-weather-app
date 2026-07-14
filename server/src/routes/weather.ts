import { Router, Request, Response, NextFunction } from 'express';
import { fetchForecast, geocodeCity } from '../openMeteoClient';
import { normalizeWeather } from '../normalize';
import { ApiError } from '../types';

export const weatherRouter = Router();

weatherRouter.get('/weather', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const city = (req.query.city as string | undefined)?.trim();

    if (!city) {
      throw new ApiError('Query parameter "city" is required, e.g. /api/weather?city=Lahore', 400);
    }
    if (city.length > 100) {
      throw new ApiError('City name is too long', 400);
    }

    const place = await geocodeCity(city);
    if (!place) {
      throw new ApiError(`No matching city found for "${city}"`, 404);
    }

    const forecast = await fetchForecast(place.latitude, place.longitude);
    const normalized = normalizeWeather(place, forecast);

    res.json(normalized);
  } catch (err) {
    next(err);
  }
});
