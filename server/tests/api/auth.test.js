import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../../src/app.js';
import pool from '../../src/db/pool.js';
import { ACCESS_COOKIE, REFRESH_COOKIE } from '../../src/lib/constants.js';
import { hashToken } from '../../src/lib/tokens.js';

const USER = { email: 'tester@example.com', password: 'correct-horse-battery', confirmAge: true };

// A fake browser: it remembers cookies between requests and always sends the CSRF header.
function newBrowser() {
  return request.agent(app).set('X-Requested-With', 'fetch');
}

// Reads one cookie's whole line out of a response's Set-Cookie headers.
function cookieLine(res, name) {
  return (res.headers['set-cookie'] ?? []).find((line) => line.startsWith(`${name}=`));
}

// Reads just the value of that cookie (the text between "name=" and the first ";").
function cookieValue(res, name) {
  return cookieLine(res, name).split(';')[0].slice(name.length + 1);
}

// Presents a specific refresh token, the way a thief (or an old browser tab) would.
function refreshWith(token) {
  return request(app)
    .post('/api/auth/refresh')
    .set('X-Requested-With', 'fetch')
    .set('Cookie', `${REFRESH_COOKIE}=${token}`);
}

async function registerUser(body = USER) {
  const browser = newBrowser();
  const res = await browser.post('/api/auth/register').send(body);
  return { browser, res };
}

describe('auth API', () => {
  beforeEach(async () => {
    await pool.query('TRUNCATE users CASCADE');
  });

  describe('register', () => {
    it('creates the account, an empty profile and two httpOnly cookies', async () => {
      const { res } = await registerUser({ ...USER, email: '  Tester@Example.COM ' });

      expect(res.status).toBe(201);
      expect(res.body.data).toEqual({
        user: { id: expect.any(String), email: 'tester@example.com', role: 'user' },
        onboardingStep: 1,
        profileComplete: false,
      });

      // Tokens travel only in cookies, never in the JSON body.
      expect(JSON.stringify(res.body)).not.toMatch(/token/i);

      const access = cookieLine(res, ACCESS_COOKIE);
      expect(access).toContain('HttpOnly');
      expect(access).toContain('SameSite=Lax');
      expect(access).toContain('Path=/;');

      const refresh = cookieLine(res, REFRESH_COOKIE);
      expect(refresh).toContain('HttpOnly');
      expect(refresh).toContain('SameSite=Strict');
      expect(refresh).toContain('Path=/api/auth;');

      // The profile exists but has no name yet (this is what migration 003 allows).
      const profile = await pool.query(
        `SELECT p.full_name, p.onboarding_step
         FROM profiles p JOIN users u ON u.id = p.user_id
         WHERE u.email = $1`,
        ['tester@example.com'],
      );
      expect(profile.rows[0]).toEqual({ full_name: null, onboarding_step: 1 });
    });

    it('rejects bad input with a message for each field', async () => {
      const res = await newBrowser()
        .post('/api/auth/register')
        .send({ email: 'not-an-email', password: 'short', confirmAge: false });

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
      expect(Object.keys(res.body.error.fields).sort()).toEqual(['confirmAge', 'email', 'password']);
    });

    it('returns 409 for an email that is already used, in any letter case', async () => {
      await registerUser();
      const { res } = await registerUser({ ...USER, email: USER.email.toUpperCase() });

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('CONFLICT');

      const count = await pool.query('SELECT count(*)::int AS n FROM users');
      expect(count.rows[0].n).toBe(1);
    });

    it('refuses a POST that lacks the X-Requested-With header', async () => {
      const res = await request(app).post('/api/auth/register').send(USER);

      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe('FORBIDDEN');
    });
  });

  describe('login', () => {
    it('gives the same answer for a wrong password and an unknown email', async () => {
      await registerUser();

      const wrongPassword = await newBrowser()
        .post('/api/auth/login')
        .send({ email: USER.email, password: 'wrong-password-123' });
      const unknownEmail = await newBrowser()
        .post('/api/auth/login')
        .send({ email: 'nobody@example.com', password: USER.password });

      expect(wrongPassword.status).toBe(401);
      expect(unknownEmail.status).toBe(401);
      expect(wrongPassword.body).toEqual(unknownEmail.body);
      expect(wrongPassword.body.error.message).toBe('Incorrect email or password');
    });
  });

  describe('protected routes', () => {
    it('return 401 without a valid access cookie', async () => {
      const noCookie = await request(app).get('/api/auth/me');
      expect(noCookie.status).toBe(401);
      expect(noCookie.body.error.code).toBe('UNAUTHENTICATED');

      const garbage = await request(app)
        .get('/api/auth/me')
        .set('Cookie', `${ACCESS_COOKIE}=not-a-real-token`);
      expect(garbage.status).toBe(401);

      const logout = await request(app).post('/api/auth/logout').set('X-Requested-With', 'fetch');
      expect(logout.status).toBe(401);
    });

    it('let a logged-in browser through', async () => {
      const { browser } = await registerUser();

      const me = await browser.get('/api/auth/me');
      expect(me.status).toBe(200);
      expect(me.body.data.user.email).toBe(USER.email);
      expect(me.body.data.onboardingStep).toBe(1);
    });
  });

  describe('refresh', () => {
    it('rotates: the old token is cancelled and points to its replacement', async () => {
      const { res: registered } = await registerUser();
      const tokenA = cookieValue(registered, REFRESH_COOKIE);

      const refreshed = await refreshWith(tokenA);
      expect(refreshed.status).toBe(200);
      expect(cookieLine(refreshed, ACCESS_COOKIE)).toBeDefined();
      const tokenB = cookieValue(refreshed, REFRESH_COOKIE);
      expect(tokenB).not.toBe(tokenA);

      const rows = (await pool.query('SELECT id, token_hash, revoked_at, replaced_by FROM refresh_tokens')).rows;
      const rowA = rows.find((row) => row.token_hash === hashToken(tokenA));
      const rowB = rows.find((row) => row.token_hash === hashToken(tokenB));
      expect(rowA.revoked_at).not.toBeNull();
      expect(rowA.replaced_by).toBe(rowB.id);
      expect(rowB.revoked_at).toBeNull();
    });

    it('revokes every session when a cancelled token is used again', async () => {
      const { res: registered } = await registerUser();
      const tokenA = cookieValue(registered, REFRESH_COOKIE);

      const first = await refreshWith(tokenA);
      expect(first.status).toBe(200);
      const tokenB = cookieValue(first, REFRESH_COOKIE);

      // Token A was already used once. Using it again looks like theft.
      const replay = await refreshWith(tokenA);
      expect(replay.status).toBe(401);

      // The honest token B was cancelled too.
      const afterTheft = await refreshWith(tokenB);
      expect(afterTheft.status).toBe(401);

      const active = await pool.query(
        'SELECT count(*)::int AS n FROM refresh_tokens WHERE revoked_at IS NULL',
      );
      expect(active.rows[0].n).toBe(0);
    });
  });

  describe('logout', () => {
    it('cancels the refresh token and clears the session', async () => {
      const { browser, res: registered } = await registerUser();
      const tokenA = cookieValue(registered, REFRESH_COOKIE);

      const out = await browser.post('/api/auth/logout');
      expect(out.status).toBe(200);
      expect(out.body.data).toEqual({ loggedOut: true });

      const me = await browser.get('/api/auth/me');
      expect(me.status).toBe(401);

      const reuse = await refreshWith(tokenA);
      expect(reuse.status).toBe(401);
    });
  });
});