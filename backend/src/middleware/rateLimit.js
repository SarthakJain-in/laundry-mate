import { isIP } from 'node:net';
import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import { config } from '../config.js';

// Behind a proxy every request has the proxy's address, which would put all visitors in one limit.
function visitor(req) {
  const forwarded = config.clientIpHeader && req.get(config.clientIpHeader);
  return ipKeyGenerator(forwarded && isIP(forwarded) ? forwarded : req.ip);
}

const limiter = (limit, skipSuccessfulRequests) => rateLimit({
  windowMs: 15 * 60 * 1000,
  limit,
  keyGenerator: visitor,
  skipSuccessfulRequests,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please try again in 15 minutes.' },
});

export const authLimiter = limiter(20, true); // only failed attempts count
export const contactLimiter = limiter(10, false);
