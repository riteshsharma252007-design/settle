import multer from 'multer';
import { PHOTO_MAX_BYTES } from '../lib/constants.js';
import { badRequest } from '../lib/errors.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: PHOTO_MAX_BYTES, files: 1, fields: 0 },
}).single('photo');

// Turns multer's errors into our usual error shape.
export function receivePhoto(req, res, next) {
  upload(req, res, (err) => {
    if (!err) return next();
    const message =
      err.code === 'LIMIT_FILE_SIZE' ? 'Photo must be 5 MB or smaller.' : 'Send one photo.';
    next(badRequest(message, { photo: message }));
  });
}