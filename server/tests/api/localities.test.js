import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import { app } from '../../src/app.js';
import pool from '../../src/db/pool.js';

describe('GET /api/localities', () => {
  let browser;

  beforeAll(async () => {
    await pool.query('TRUNCATE users CASCADE');
    browser = request.agent(app).set('X-Requested-With', 'fetch');
    await browser
      .post('/api/auth/register')
      .send({ email: 'areas@example.com', password: 'correct-horse-battery', confirmAge: true });
  });

  it('needs a logged-in user', async () => {
    const res = await request(app).get('/api/localities');
    expect(res.status).toBe(401);
  });

  it('lists the 14 localities of a city', async () => {
    const res = await browser.get('/api/localities?city=Bengaluru');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(14);
    expect(res.body.data[0]).toEqual({
      id: expect.any(String),
      city: 'Bengaluru',
      name: expect.any(String),
    });
  });

  it('searches by part of a name, ignoring capitals', async () => {
    const res = await browser.get('/api/localities?q=NAGAR');
    const names = res.body.data.map((locality) => locality.name);
    expect(names.sort()).toEqual(['Indiranagar', 'JP Nagar', 'Jayanagar']);
  });

  it('returns an empty list for an unknown city', async () => {
    const res = await browser.get('/api/localities?city=Atlantis');
    expect(res.body.data).toEqual([]);
  });

  it('treats % as ordinary text', async () => {
    const res = await browser.get('/api/localities?q=%25');
    expect(res.body.data).toEqual([]);
  });

  it('rejects a city sent twice', async () => {
    const res = await browser.get('/api/localities?city=a&city=b');
    expect(res.status).toBe(400);
  });
});