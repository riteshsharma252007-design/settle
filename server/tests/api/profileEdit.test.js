import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { app } from '../../src/app.js';
import pool from '../../src/db/pool.js';
import { todayString } from '../../src/lib/time.js';

describe('editing a profile', () => {
  let browser;
  const edit = (body) => browser.patch('/api/profile/me').send(body);

  beforeEach(async () => {
    await pool.query('TRUNCATE users CASCADE');
    browser = request.agent(app).set('X-Requested-With', 'fetch');
    await browser
      .post('/api/auth/register')
      .send({ email: 'edit@example.com', password: 'correct-horse-battery', confirmAge: true });
    const area = await pool.query("SELECT id FROM localities WHERE name = 'Indiranagar'");
    const answers = [
      { fullName: 'Asha Rao', gender: 'woman', flatmateGenderPref: 'anyone', city: 'Bengaluru' },
      {
        budgetMin: 14000,
        budgetMax: 22000,
        localityIds: [area.rows[0].id],
        moveInDate: todayString(),
      },
      { bedtime: '23:00', wakeTime: '07:00', cleanliness: 4, guestFrequency: 'sometimes' },
      { smokes: false, hasPets: false, okWithSmokers: false, okWithPets: true },
      { dateOfBirth: '2000-05-10', occupation: 'Designer', tags: ['Board games'] },
    ];
    for (const [index, body] of answers.entries()) {
      if (index === 4) await pool.query("UPDATE profiles SET photo_url = 'https://img.test/me'");
      await browser.patch(`/api/profile/me/step/${index + 1}`).send(body);
    }
  });

  afterEach(async () => {
    await pool.query("DELETE FROM localities WHERE city = 'Testville'");
  });

  it('changes only what was sent', async () => {
    const res = await edit({ bio: 'Tea person', bedtime: '00:30' });
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({
      bio: 'Tea person',
      bedtime: '00:30',
      wakeTime: '07:00',
      tags: ['Board games'],
    });
  });

  it('checks a new value against the stored ones', async () => {
    const res = await edit({ budgetMin: 30000 });
    expect(res.status).toBe(400);
    expect(res.body.error.fields.budgetMax).toBeDefined();
  });

  it('is not blocked by an old move-in date', async () => {
    await pool.query("UPDATE profiles SET move_in_date = '2020-01-01'");
    const res = await edit({ budgetMax: 25000 });
    expect(res.status).toBe(200);
    expect(res.body.data.moveInDate).toBe('2020-01-01');
  });

  it('clears areas when the city changes', async () => {
    await pool.query("INSERT INTO localities (city, name) VALUES ('Testville', 'Old Town')");
    const res = await edit({ city: 'Testville' });
    expect(res.body.data.localities).toEqual([]);
  });

  it('ignores fields nobody may edit', async () => {
    const res = await edit({ verificationStatus: 'verified' });
    expect(res.status).toBe(200);
    const row = await pool.query('SELECT verification_status FROM profiles');
    expect(row.rows[0].verification_status).toBe('unverified');
  });

  it('refuses an unfinished profile', async () => {
    await pool.query('UPDATE profiles SET profile_completed_at = NULL');
    const res = await edit({ bio: 'Hi' });
    expect(res.status).toBe(409);
  });

  it('hides and shows the profile', async () => {
    const hidden = await browser.patch('/api/profile/me/visibility').send({ isDiscoverable: false });
    expect(hidden.status).toBe(200);
    expect((await browser.get('/api/profile/me')).body.data.isDiscoverable).toBe(false);

    const bad = await browser.patch('/api/profile/me/visibility').send({ isDiscoverable: 'no' });
    expect(bad.status).toBe(400);
  });
});