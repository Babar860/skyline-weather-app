import cors from 'cors';
import express from 'express';
import { config } from './config';
import { errorHandler } from './errorHandler';
import { weatherRouter } from './routes/weather';

const app = express();

app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api', weatherRouter);

// 404 for anything else under /api
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`Skyline server listening on http://localhost:${config.port}`);
});
