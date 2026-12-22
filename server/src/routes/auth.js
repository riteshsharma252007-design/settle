import { Router } from 'express';
import { z } from 'zod';
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  REFRESH_COOKIE,
} from '../lib/constants.js';
import { clearAuthCookies, setAuthCookies } from '../lib/cookies.js';
import { apiLimiter, authLimiter } from '../middleware/rateLimits.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import * as authService from '../services/authService.js';

export const authRouter = Router();

// ---- What a valid request looks like ----

// Trimmed and lower-cased first, so "  Ritesh@Mail.com " becomes "ritesh@mail.com".
const email = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, 'Email is too long.')
  .email('Enter a valid email address.');

// bcrypt only reads 72 BYTES, and one emoji is 4 bytes, so we count bytes.
const newPassword = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Use at least ${PASSWORD_MIN_LENGTH} characters.`)
  .refine(
    (value) => Buffer.byteLength(value, 'utf8') <= PASSWORD_MAX_LENGTH,
    `Use at most ${PASSWORD_MAX_LENGTH} characters.`,
  );

const registerBody = z.object({
  email,
  password: newPassword,
  confirmAge: z
    .boolean()
    .refine((value) => value === true, 'You must be 18 or older to use Settle.'),
});

// Login does not re-check the password rules; it only needs something to compare.
const loginBody = z.object({
  email,
  password: z.string().min(1, 'Enter your password.'),
});

// ---- The five doors ----

authRouter.post('/register', authLimiter, validate({ body: registerBody }), async (req, res) => {
  const { session, ...auth } = await authService.register(req.valid.body);
  setAuthCookies(res, session);
  res.status(201).json({ data: auth });
});

authRouter.post('/login', authLimiter, validate({ body: loginBody }), async (req, res) => {
  const { session, ...auth } = await authService.login(req.valid.body);
  setAuthCookies(res, session);
  res.json({ data: auth });
});

// No requireAuth here: the access token has usually expired, that is why we are refreshing.
authRouter.post('/refresh', async (req, res) => {
  try {
    const { session, ...auth } = await authService.refresh(req.cookies[REFRESH_COOKIE]);
    setAuthCookies(res, session);
    res.json({ data: auth });
  } catch (err) {
    // If the token is dead, tell the browser to stop sending it.
    // Other failures (such as a database outage) must not log people out.
    if (err.status === 401) {
      clearAuthCookies(res);
    }
    throw err;
  }
});

authRouter.post('/logout', requireAuth, async (req, res) => {
  await authService.logout(req.cookies[REFRESH_COOKIE]);
  clearAuthCookies(res);
  res.json({ data: { loggedOut: true } });
});

authRouter.get('/me', requireAuth, apiLimiter, async (req, res) => {
  const auth = await authService.getMe(req.user.userId);
  res.json({ data: auth });
});