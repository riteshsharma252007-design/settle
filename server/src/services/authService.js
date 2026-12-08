import bcrypt from 'bcryptjs';
import { findOnboardingState, insertEmptyProfile } from '../db/queries/profiles.js';
import {
  findRefreshTokenByHash,
  insertRefreshToken,
  revokeAllRefreshTokensForUser,
  revokeRefreshToken,
  revokeRefreshTokenByHash,
} from '../db/queries/refreshTokens.js';
import { findUserByEmail, findUserById, insertUser } from '../db/queries/users.js';
import pool from '../db/pool.js';
import { withTransaction } from '../db/transaction.js';
import { BCRYPT_COST, MS_PER_DAY, REFRESH_TOKEN_DAYS } from '../lib/constants.js';
import { conflict, forbidden, unauthenticated } from '../lib/errors.js';
import { logger } from '../lib/logger.js';
import { generateRefreshToken, hashToken, signAccessToken } from '../lib/tokens.js';

// The same words for "no such email" and "wrong password" (App Flow, flow 2).
const LOGIN_FAILED_MESSAGE = 'Incorrect email or password';

// A real bcrypt hash of a password nobody has. When an email is unknown we still
// compare against it, so the response takes as long as for a real account.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', BCRYPT_COST);

// Thrown inside a transaction when a refresh token turns out to be used twice,
// so that everything done in that transaction is rolled back.
class TokenReuseError extends Error {}

// Creates a refresh token row plus a matching access token.
async function createSession(db, user) {
  const refreshToken = generateRefreshToken();
  const refreshTokenId = await insertRefreshToken(db, {
    userId: user.id,
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + REFRESH_TOKEN_DAYS * MS_PER_DAY),
  });
  const accessToken = signAccessToken({ userId: user.id, role: user.role });
  return { accessToken, refreshToken, refreshTokenId };
}

// What the app needs to decide which screen to show (App Flow section 2).
// A user always has a profile row, because registration creates both together.
async function buildAuthResult(db, user) {
  const onboarding = await findOnboardingState(db, user.id);
  return {
    user: { id: user.id, email: user.email, role: user.role },
    onboardingStep: onboarding.onboarding_step,
    profileComplete: onboarding.profile_complete,
  };
}

// A cancelled token came back: assume it was stolen and cancel them all.
async function revokeEverySessionAfterReuse(userId) {
  await revokeAllRefreshTokensForUser(pool, userId);
  logger.warn({ event: 'refresh_token_reuse', userId }, 'Reused refresh token; all sessions revoked');
}

export async function register({ email, password }) {
  // Hash first: it is slow, and we should not hold a database connection while waiting.
  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);

  try {
    const result = await withTransaction(async (db) => {
      const user = await insertUser(db, { email, passwordHash });
      await insertEmptyProfile(db, user.id);
      const session = await createSession(db, user);
      const auth = await buildAuthResult(db, user);
      return { ...auth, session };
    });
    logger.info({ event: 'signup', userId: result.user.id }, 'Account created');
    return result;
  } catch (err) {
    // 23505 is PostgreSQL's "unique_violation". The unique index decides, not a
    // look-up beforehand, so two simultaneous sign-ups cannot both succeed.
    if (err.code === '23505' && err.constraint === 'users_email_lower_uq') {
      throw conflict('An account with this email already exists. Log in?');
    }
    throw err;
  }
}

export async function login({ email, password }) {
  const user = await findUserByEmail(pool, email);

  // Always run bcrypt, even for an unknown email, so timing reveals nothing.
  const passwordMatches = await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH);
  if (!user || !passwordMatches) {
    throw unauthenticated(LOGIN_FAILED_MESSAGE);
  }
  if (user.status !== 'active') {
    throw forbidden('This account has been suspended.');
  }

  const session = await createSession(pool, user);
  const auth = await buildAuthResult(pool, user);
  return { ...auth, session };
}

export async function refresh(refreshToken) {
  if (!refreshToken) {
    throw unauthenticated();
  }

  const stored = await findRefreshTokenByHash(pool, hashToken(refreshToken));
  if (!stored) {
    throw unauthenticated();
  }
  if (stored.revoked_at) {
    await revokeEverySessionAfterReuse(stored.user_id);
    throw unauthenticated('Please log in again.');
  }
  if (stored.expires_at <= new Date()) {
    throw unauthenticated();
  }

  try {
    return await withTransaction(async (db) => {
      const user = await findUserById(db, stored.user_id);
      if (!user || user.status !== 'active') {
        throw unauthenticated();
      }
      // Make the new token first, then cancel the old one and point it at the new one.
      const session = await createSession(db, user);
      const revoked = await revokeRefreshToken(db, stored.id, session.refreshTokenId);
      if (!revoked) {
        // Someone else used this same token a moment ago: roll everything back.
        throw new TokenReuseError();
      }
      const auth = await buildAuthResult(db, user);
      return { ...auth, session };
    });
  } catch (err) {
    if (err instanceof TokenReuseError) {
      await revokeEverySessionAfterReuse(stored.user_id);
      throw unauthenticated('Please log in again.');
    }
    throw err;
  }
}

export async function logout(refreshToken) {
  if (!refreshToken) return;
  await revokeRefreshTokenByHash(pool, hashToken(refreshToken));
}

export async function getMe(userId) {
  const user = await findUserById(pool, userId);
  if (!user || user.status !== 'active') {
    throw unauthenticated();
  }
  return buildAuthResult(pool, user);
}