import express, { type NextFunction, type Request, type Response } from 'express';
import { apiRouter } from '../server/routes/clients.ts';

const app = express();

app.set('trust proxy', 1);

app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(express.json({ limit: '1mb' }));

// Mount on both /api and / so requests succeed whether Vercel preserves or strips the /api prefix.
app.use('/api', apiRouter);
app.use('/', apiRouter);

app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled serverless API error:', err);
  res.status(500).json({ error: 'An unexpected server error occurred' });
});

export default app;
