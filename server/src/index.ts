import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import mealdbRouter from './routes/mealdb';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5174;

app.use(helmet());
app.use(
  cors({
    origin: '*'
  })
);
app.use(compression());
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api', mealdbRouter);

app.use('/api/*', (_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.use(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  (err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
);

// For production you can optionally serve the built client here:
// const clientBuildPath = path.join(__dirname, '../../client/dist');
// app.use(express.static(clientBuildPath));
// app.get('*', (_req, res) => {
//   res.sendFile(path.join(clientBuildPath, 'index.html'));
// });

app.listen(PORT, () => {
  console.log(`API server listening on http://localhost:${PORT}`);
});

