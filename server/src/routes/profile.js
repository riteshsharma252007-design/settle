import { Router } from 'express';
import { apiLimiter } from '../middleware/rateLimits.js';
import { requireAuth } from '../middleware/requireAuth.js';
import * as profileService from '../services/profileService.js';

export const profileRouter = Router();

profileRouter.get('/me', requireAuth, apiLimiter, async (req, res) => {
  const profile = await profileService.getMyProfile(req.user.userId);
  res.json({ data: profile });
});