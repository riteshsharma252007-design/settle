import { Router } from 'express';
import { z } from 'zod';
import { apiLimiter } from '../middleware/rateLimits.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import * as profileService from '../services/profileService.js';

export const localitiesRouter = Router();

const listQuery = z.object({
  city: z.string().trim().max(80).optional(),
  q: z.string().trim().max(80).optional(),
});

localitiesRouter.get('/', requireAuth, apiLimiter, validate({ query: listQuery }), async (req, res) => {
  const localities = await profileService.listLocalities(req.valid.query);
  res.json({ data: localities });
});