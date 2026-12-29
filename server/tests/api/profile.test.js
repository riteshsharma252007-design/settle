import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../../src/app.js';
import pool from '../../src/db/pool.js';

describe('GET /api/profile/me', () => {
  let browser;

  beforeEach(async () => {
    await pool.query('TRUNCATE users CASCADE');
    browser = request.agent(app).set('X-Requested-With', 'fetch');
    await browser
      .post('/api/auth/register')
      .send({ email: 'me@example.com', password: 'correct-horse-battery', confirmAge: true });
  });

  it('needs a logged-in user', async () => {
    const res = await request(app).get('/api/profile/me');
    expect(res.status).toBe(401);
  });

  it('shows an empty profile for a new account', async () => {
    const res = await browser.get('/api/profile/me');
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({
      fullName: null,
      bedtime: null,
      onboardingStep: 1,
      profileComplete: false,
      localities: [],
      tags: [],
    });
  });

  it('translates database values into API values', async () => {
    await pool.query(
      `UPDATE profiles SET full_name = 'Asha Rao', bedtime_minutes = 0,
       wake_minutes = 420, move_in_date = '2027-03-01'`,
    );
    await pool.query(
      `INSERT INTO profile_localities (user_id, locality_id)
       SELECT p.user_id, l.id FROM profiles p, localities l WHERE l.name = 'Indiranagar'`,
    );

    const res = await browser.get('/api/profile/me');

    expect(res.body.data).toMatchObject({
      fullName: 'Asha Rao',
      bedtime: '00:00',
      wakeTime: '07:00',
      moveInDate: '2027-03-01',
    });
    expect(res.body.data.localities.map((l) => l.name)).toEqual(['Indiranagar']);
  });
});