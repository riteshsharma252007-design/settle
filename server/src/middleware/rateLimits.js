import rateLimit from 'express-rate-limit';
import { config } from '../config.js';
import {
  API_RATE_LIMIT_MAX,
  AUTH_RATE_LIMIT_MAX,
  MS_PER_MINUTE,
  RATE_LIMIT_WINDOW_MINUTES,
} from '../lib/constants.js';
import { tooManyRequests } from '../lib/errors.js';

const shared = {
  windowMs: RATE_LIMIT_WINDOW_MINUTES * MS_PER_MINUTE,
  standardHeaders: true, // tell clients how many requests they have left
  legacyHeaders: false,
  // Hand the problem to our central error handler, so it has the usual JSON shape.
  handler: (req, res, next) => next(tooManyRequests()),
  // Automated tests send many requests from one address and must not be throttled.
  skip: () => config.nodeEnv === 'test',
};

// For register and login: guards against password guessing. Counted per IP address.
export const authLimiter = rateLimit({ ...shared, limit: AUTH_RATE_LIMIT_MAX });

// For logged-in routes: counted per user. Only use it AFTER requireAuth,
// because it reads req.user.
export const apiLimiter = rateLimit({
  ...shared,
  limit: API_RATE_LIMIT_MAX,
  keyGenerator: (req) => req.user.userId,
});