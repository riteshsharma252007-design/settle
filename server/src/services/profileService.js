import {
  countLocalitiesInCity,
  deleteProfileLocalities,
  findLocalities,
  findProfileLocalities,
  replaceProfileLocalities,
} from '../db/queries/localities.js';
import {
  advanceOnboardingStep,
  findProfile,
  findProfileForUpdate,
  rewindToAreasStep,
  saveBasics,
  saveHabits,
  saveRhythm,
  saveSearchCriteria,
} from '../db/queries/profiles.js';
import pool from '../db/pool.js';
import { withTransaction } from '../db/transaction.js';
import { badRequest, conflict, unauthenticated } from '../lib/errors.js';
import { minutesToTime, timeToMinutes } from '../lib/time.js';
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

const CHECK_FIELDS = 'Please check the highlighted fields.';

async function saveStep1(db, userId, data, current) {
  const areas = await findLocalities(db, { city: data.city, search: null });
  if (areas.length === 0) {
    throw badRequest(CHECK_FIELDS, { city: 'We are not in that city yet.' });
  }
  await saveBasics(db, userId, data);
  if (current.city && current.city !== data.city) {
    await deleteProfileLocalities(db, userId);
    await rewindToAreasStep(db, userId);
  }
}

async function saveStep2(db, userId, data, current) {
  const found = await countLocalitiesInCity(db, { ids: data.localityIds, city: current.city });
  if (found !== data.localityIds.length) {
    throw badRequest(CHECK_FIELDS, { localityIds: 'Choose areas from your city.' });
  }
  await saveSearchCriteria(db, userId, data);
  await replaceProfileLocalities(db, userId, data.localityIds);
}

async function saveStep3(db, userId, data) {
  await saveRhythm(db, userId, {
    ...data,
    bedtimeMinutes: timeToMinutes(data.bedtime),
    wakeMinutes: timeToMinutes(data.wakeTime),
  });
}

const STEP_SAVERS = { 1: saveStep1, 2: saveStep2, 3: saveStep3, 4: saveHabits };

export async function saveStep(userId, step, data) {
  return withTransaction(async (db) => {
    const current = await findProfileForUpdate(db, userId);
    if (!current) {
      throw unauthenticated();
    }
    if (step > current.onboarding_step) {
      throw conflict('Please finish the earlier steps first.');
    }
    await STEP_SAVERS[step](db, userId, data, current);
    const onboardingStep = await advanceOnboardingStep(db, userId, step + 1);
    return { nextStep: step + 1, onboardingStep };
  });
}