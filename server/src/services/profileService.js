import { findLocalities, findProfileLocalities } from '../db/queries/localities.js';
import { findProfile } from '../db/queries/profiles.js';
import pool from '../db/pool.js';
import { unauthenticated } from '../lib/errors.js';
import { minutesToTime } from '../lib/time.js';

const toTime = (minutes) => (minutes === null ? null : minutesToTime(minutes));

// Database names (snake_case) to API names (camelCase).
function toApiProfile(row, localities) {
  return {
    fullName: row.full_name,
    gender: row.gender,
    flatmateGenderPref: row.flatmate_gender_pref,
    city: row.city,
    budgetMin: row.budget_min,
    budgetMax: row.budget_max,
    moveInDate: row.move_in_date,
    bedtime: toTime(row.bedtime_minutes),
    wakeTime: toTime(row.wake_minutes),
    cleanliness: row.cleanliness,
    guestFrequency: row.guest_frequency,
    smokes: row.smokes,
    hasPets: row.has_pets,
    okWithSmokers: row.ok_with_smokers,
    okWithPets: row.ok_with_pets,
    diet: row.diet,
    workMode: row.work_mode,
    dateOfBirth: row.date_of_birth,
    occupation: row.occupation,
    workplace: row.workplace,
    bio: row.bio,
    tags: row.tags,
    photoUrl: row.photo_url,
    isDiscoverable: row.is_discoverable,
    onboardingStep: row.onboarding_step,
    profileComplete: row.profile_complete,
    localities,
  };
}

export async function listLocalities({ city, q }) {
  return findLocalities(pool, { city: city || null, search: q || null });
}

export async function getMyProfile(userId) {
  const row = await findProfile(pool, userId);
  if (!row) {
    throw unauthenticated();
  }
  const localities = await findProfileLocalities(pool, userId);
  return toApiProfile(row, localities);
}