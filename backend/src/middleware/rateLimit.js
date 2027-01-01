import { rateLimit } from 'express-rate-limit';

const limiter = (limit, skipSuccessfulRequests) => rateLimit({
  windowMs: 15 * 60 * 1000,
  limit,
  skipSuccessfulRequests,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please try again in 15 minutes.' },
});

export const authLimiter = limiter(20, true); // only failed attempts count
export const contactLimiter = limiter(10, false);
