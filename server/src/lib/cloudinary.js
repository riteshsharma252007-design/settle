import { v2 as cloudinary } from 'cloudinary';
import { config } from '../config.js';
import { PHOTO_FOLDER, PHOTO_MAX_WIDTH } from './constants.js';

cloudinary.config({
  cloud_name: config.cloudinary.cloudName,
  api_key: config.cloudinary.apiKey,
  api_secret: config.cloudinary.apiSecret,
  secure: true,
});

export function uploadPhoto(buffer) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: PHOTO_FOLDER,
        resource_type: 'image',
        transformation: [{ width: PHOTO_MAX_WIDTH, crop: 'limit' }],
      },
      (error, result) => {
        if (error) return reject(error);
        const url = cloudinary.url(result.public_id, {
          version: result.version,
          quality: 'auto',
          fetch_format: 'auto',
        });
        resolve({ url, publicId: result.public_id });
      },
    );
    stream.end(buffer);
  });
}

export async function deletePhoto(publicId) {
  await cloudinary.uploader.destroy(publicId);
}

export function pingCloudinary() {
  return cloudinary.api.ping();
}