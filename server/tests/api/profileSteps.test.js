import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { app } from '../../src/app.js';
import pool from '../../src/db/pool.js';
import { todayString } from '../../src/lib/time.js';

describe('PATCH /api/profile/me/step/:n', () => {
  let browser;
  let answers;

  const save = (step, body = answers[step]) =>
    browser.patch(`/api/profile/me/step/${step}`).send(body);
  const me = async () => (await browser.get('/api/profile/me')).body.data;

  beforeEach(async () => {
    await pool.query('TRUNCATE users CASCADE');
    browser = request.agent(app).set('X-Requested-With', 'fetch');
    await browser
      .post('/api/auth/register')
      .send({ email: 'steps@example.com', password: 'correct-horse-battery', confirmAge: true });
    const area = await pool.query("SELECT id FROM localities WHERE name = 'Indiranagar'");
    answers = {
      1: { fullName: 'Asha Rao', gender: 'woman', flatmateGenderPref: 'anyone', city: 'Bengaluru' },
      2: {
        budgetMin: 14000,
        budgetMax: 22000,
        localityIds: [area.rows[0].id],
        moveInDate: todayString(),
      },
      3: { bedtime: '23:00', wakeTime: '07:00', cleanliness: 4, guestFrequency: 'sometimes' },
      4: { smokes: false, hasPets: false, okWithSmokers: false, okWithPets: true },
    };
  });

  afterEach(async () => {
    await pool.query("DELETE FROM localities WHERE city = 'Testville'");
  });

  it('saves all four steps and remembers them', async () => {
    for (const step of [1, 2, 3, 4]) {
      const res = await save(step);
      expect(res.status).toBe(200);
      expect(res.body.data.nextStep).toBe(step + 1);
    }
    const profile = await me();
    expect(profile).toMatchObject({
      fullName: 'Asha Rao',
      bedtime: '23:00',
      okWithPets: true,
      onboardingStep: 5,
      profileComplete: false,
    });
    expect(profile.localities.map((l) => l.name)).toEqual(['Indiranagar']);
  });

  it('refuses to skip ahead', async () => {
    const res = await save(3);
    expect(res.status).toBe(409);
  });

  it('names the field that is wrong', async () => {
    const res = await save(1, { ...answers[1], fullName: 'A' });
    expect(res.status).toBe(400);
    expect(Object.keys(res.body.error.fields)).toEqual(['fullName']);
  });

  it('rejects a city we do not serve', async () => {
    const res = await save(1, { ...answers[1], city: 'Atlantis' });
    expect(res.status).toBe(400);
    expect(res.body.error.fields.city).toBeDefined();
  });

  it('rejects an unknown area', async () => {
    await save(1);
    const res = await save(2, {
      ...answers[2],
      localityIds: ['3f0c2b8e-1d2a-4c6b-9a1e-5b7f0d9c4a11'],
    });
    expect(res.status).toBe(400);
    expect(res.body.error.fields.localityIds).toBeDefined();
  });

  it('keeps progress when you go back and edit', async () => {
    for (const step of [1, 2, 3]) await save(step);
    const res = await save(1);
    expect(res.body.data.onboardingStep).toBe(4);
  });

  it('clears areas and returns to step 2 after a city change', async () => {
    await pool.query("INSERT INTO localities (city, name) VALUES ('Testville', 'Old Town')");
    for (const step of [1, 2, 3]) await save(step);

    const res = await save(1, { ...answers[1], city: 'Testville' });

    expect(res.body.data.onboardingStep).toBe(2);
    expect((await me()).localities).toEqual([]);
  });
});