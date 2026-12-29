import { findLocalities } from '../db/queries/localities.js';
import pool from '../db/pool.js';

export async function listLocalities({ city, q }) {
  return findLocalities(pool, { city: city || null, search: q || null });
}