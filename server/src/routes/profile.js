import { Router } from 'express';
import { apiLimiter } from '../middleware/rateLimits.js';
import { requireAuth } from '../middleware/requireAuth.js';
import * as profileService from '../services/profileService.js';
import { stepSchemas } from '../lib/profileSchemas.js';
import { validate } from '../middleware/validate.js';
import { receivePhoto } from '../middleware/receivePhoto.js';
import { z } from 'zod';
export const profileRouter = Router();

profileRouter.get('/me', requireAuth, apiLimiter, async (req, res) => {
  const profile = await profileService.getMyProfile(req.user.userId);
  res.json({ data: profile });
});
for (const step of [1, 2, 3, 4,5]) {
  profileRouter.patch(
    `/me/step/${step}`,
    requireAuth,
    apiLimiter,
    validate({ body: stepSchemas[step] }),
    async (req, res) => {
      const result = await profileService.saveStep(req.user.userId, step, req.valid.body);
      res.json({ data: result });
    },
  );
}
profileRouter.post('/me/photo', requireAuth, apiLimiter, receivePhoto, async (req, res) => {
  const result = await profileService.uploadProfilePhoto(req.user.userId, req.file);
  res.json({ data: result });
});
const editBody = z.record(z.string(), z.unknown());
const visibilityBody = z.object({ isDiscoverable: z.boolean() });

profileRouter.patch('/me', requireAuth, apiLimiter, validate({ body: editBody }), async (req, res) => {
  const profile = await profileService.updateProfile(req.user.userId, req.valid.body);
  res.json({ data: profile });
});

profileRouter.patch(
  '/me/visibility',
  requireAuth,
  apiLimiter,
  validate({ body: visibilityBody }),
  async (req, res) => {
    const result = await profileService.setVisibility(req.user.userId, req.valid.body.isDiscoverable);
    res.json({ data: result });
  },
);
