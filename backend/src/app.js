import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import authRoutes from './routes/auth.js';
import orderRoutes from './routes/orders.js';
import ownerRoutes from './routes/owner.js';
import profileRoutes from './routes/profile.js';
import publicRoutes from './routes/public.js';
import walletRoutes from './routes/wallet.js';
import { config } from './config.js';
import { frontend } from './frontend.js';
import { HttpError } from './utils.js';

export const app = express();

app.use(helmet());
app.use(express.json({ limit: '20kb' }));
app.use(cookieParser());
app.use((req, _res, next) => {
  req.body ??= {};
  next();
});

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api', publicRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/owner', ownerRoutes);

// In development Vite serves the frontend instead.
if (config.isProduction) app.use(frontend(config.frontendDir));

app.use((_req, _res, next) => next(new HttpError(404, 'Not found.')));

app.use((error, _req, res, _next) => {
  if (error.code === 11000) {
    const message = error.keyPattern?.mobile
      ? 'This mobile number is already registered.'
      : 'This record already exists.';
    return res.status(409).json({ message });
  }
  const status = error.status ?? 500;
  if (status >= 500) console.error(error);
  res.status(status).json({ message: status >= 500 ? 'Something went wrong. Please try again.' : error.message });
});
