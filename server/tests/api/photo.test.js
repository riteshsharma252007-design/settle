import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../../src/app.js';
import pool from '../../src/db/pool.js';
import { deletePhoto, uploadPhoto } from '../../src/lib/cloudinary.js';
import { PHOTO_MAX_BYTES } from '../../src/lib/constants.js';

// Replace the real Cloudinary helpers with fakes.
vi.mock('../../src/lib/cloudinary.js', () => ({
  uploadPhoto: vi.fn(),
  deletePhoto: vi.fn(),
}));

const URL_PATH = '/api/profile/me/photo';
const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0]);

describe('POST /api/profile/me/photo', () => {
  let browser;
  const send = (bytes) => browser.post(URL_PATH).attach('photo', bytes, 'me.jpg');

  beforeEach(async () => {
    uploadPhoto
      .mockReset()
      .mockResolvedValueOnce({ url: 'https://img.test/1', publicId: 'id-1' })
      .mockResolvedValueOnce({ url: 'https://img.test/2', publicId: 'id-2' });
    deletePhoto.mockReset().mockResolvedValue();
    await pool.query('TRUNCATE users CASCADE');
    browser = request.agent(app).set('X-Requested-With', 'fetch');
    await browser
      .post('/api/auth/register')
      .send({ email: 'photo@example.com', password: 'correct-horse-battery', confirmAge: true });
  });

  it('needs a logged-in user', async () => {
    const res = await request(app).post(URL_PATH).set('X-Requested-With', 'fetch');
    expect(res.status).toBe(401);
  });

  it('uploads and remembers the photo', async () => {
    const res = await send(JPEG);
    expect(res.status).toBe(200);
    expect(res.body.data.photoUrl).toBe('https://img.test/1');
    const me = await browser.get('/api/profile/me');
    expect(me.body.data.photoUrl).toBe('https://img.test/1');
    expect(deletePhoto).not.toHaveBeenCalled();
  });

  it('deletes the old photo when replaced', async () => {
    await send(JPEG);
    await send(JPEG);
    expect(deletePhoto).toHaveBeenCalledWith('id-1');
  });

  it('refuses a file that only pretends to be an image', async () => {
    const res = await send(Buffer.from('I am not a picture'));
    expect(res.status).toBe(400);
    expect(res.body.error.fields.photo).toBeDefined();
    expect(uploadPhoto).not.toHaveBeenCalled();
  });

  it('refuses a file over 5 MB', async () => {
    const res = await send(Buffer.alloc(PHOTO_MAX_BYTES + 1));
    expect(res.status).toBe(400);
    expect(res.body.error.fields.photo).toContain('5 MB');
  });

  it('asks for a file when none is sent', async () => {
    const res = await browser.post(URL_PATH);
    expect(res.status).toBe(400);
  });
});