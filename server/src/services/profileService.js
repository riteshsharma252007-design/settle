import {
  countLocalitiesInCity,
  deleteProfileLocalities,
  findLocalities,
  findProfileLocalities,
  replaceProfileLocalities,
} from '../db/queries/localities.js';
import {
  advanceOnboardingStep,
  findPhotoPublicId,
  findProfile,
  findProfileForUpdate,
  rewindToAreasStep,
  saveBasics,
  saveHabits,
  saveIdentity,
  savePhotoOnProfile,
  saveRhythm,
  saveSearchCriteria,
  setDiscoverable,
} from '../db/queries/profiles.js';
import pool from '../db/pool.js';
import { withTransaction } from '../db/transaction.js';
import { deletePhoto, uploadPhoto } from '../lib/cloudinary.js';
import { LAST_ONBOARDING_STEP } from '../lib/constants.js';
import { badRequest, conflict, unauthenticated } from '../lib/errors.js';
import { detectImageType } from '../lib/imageType.js';
import { logger } from '../lib/logger.js';
import { stepSchemas } from '../lib/profileSchemas.js';
import { minutesToTime, timeToMinutes, todayString } from '../lib/time.js';
import { toFields } from '../middleware/validate.js';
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

async function saveStep5(db, userId, data, current) {
  if (!current.photo_url) {
    throw photoProblem('Add a photo to finish.');
  }
  await saveIdentity(db, userId, data);
}

const STEP_SAVERS = { 1: saveStep1, 2: saveStep2, 3: saveStep3, 4: saveHabits, 5: saveStep5 };

export async function saveStep(userId, step, data) {
  const { response, justCompleted } = await withTransaction(async (db) => {
    const current = await findProfileForUpdate(db, userId);
    if (!current) {
      throw unauthenticated();
    }
    if (step > current.onboarding_step) {
      throw conflict('Please finish the earlier steps first.');
    }
    await STEP_SAVERS[step](db, userId, data, current);

    const isLast = step === LAST_ONBOARDING_STEP;
    const bookmark = Math.min(step + 1, LAST_ONBOARDING_STEP);
    const onboardingStep = await advanceOnboardingStep(db, userId, bookmark);
    return {
      response: {
        nextStep: isLast ? null : step + 1,
        onboardingStep,
        profileComplete: isLast || current.profile_complete,
      },
      justCompleted: isLast && !current.profile_complete,
    };
  });

  // Logged only after the save has really happened (PRD section 9).
  if (justCompleted) {
    logger.info({ event: 'onboarding_completed', userId }, 'Profile completed');
  }
  return response;
}
function photoProblem(message) {
  return badRequest(message, { photo: message });
}

export async function uploadProfilePhoto(userId, file) {
  if (!file) {
    throw photoProblem('Choose a photo.');
  }
  if (!detectImageType(file.buffer)) {
    throw photoProblem('Use a JPEG, PNG or WebP image.');
  }

  const oldPublicId = await findPhotoPublicId(pool, userId);

  let uploaded;
  try {
    uploaded = await uploadPhoto(file.buffer);
  } catch (err) {
    // Cloudinary answers 400 when the file is damaged.
    if (err.http_code === 400) throw photoProblem('That image could not be read.');
    throw err;
  }

  await savePhotoOnProfile(pool, userId, uploaded);

  if (oldPublicId) {
    // A failed clean-up must not fail the upload.
    await deletePhoto(oldPublicId).catch((err) => {
      logger.warn({ event: 'photo_delete_failed', userId, err }, 'Old photo was not deleted');
    });
  }
  return { photoUrl: uploaded.url };
}
// The steps that own at least one of the fields being changed.
function touchedSteps(changes) {
  return [1, 2, 3, 4, 5].filter((step) =>
    Object.keys(stepSchemas[step].shape).some((field) => Object.hasOwn(changes, field)),
  );
}

export async function updateProfile(userId, changes) {
  await withTransaction(async (db) => {
    const locked = await findProfileForUpdate(db, userId);
    if (!locked) {
      throw unauthenticated();
    }
    if (!locked.profile_complete) {
      throw conflict('Finish onboarding first.');
    }

    const current = toApiProfile(
      await findProfile(db, userId),
      await findProfileLocalities(db, userId),
    );
    const merged = {
      ...current,
      localityIds: current.localities.map((locality) => locality.id),
      ...changes,
    };
    const keepDate = !Object.hasOwn(changes, 'moveInDate');
    const input = keepDate ? { ...merged, moveInDate: todayString() } : merged;

    for (const step of touchedSteps(changes)) {
      const result = stepSchemas[step].safeParse(input);
      if (!result.success) {
        throw badRequest(CHECK_FIELDS, toFields(result.error));
      }
      const data = keepDate ? { ...result.data, moveInDate: current.moveInDate } : result.data;
      // Step 1 needs the old city to notice a change; later steps need the new one.
      const context = step === 1 ? locked : { ...locked, city: merged.city };
      await STEP_SAVERS[step](db, userId, data, context);
    }
  });
  return getMyProfile(userId);
}

export async function setVisibility(userId, isDiscoverable) {
  await setDiscoverable(pool, userId, isDiscoverable);
  return { isDiscoverable };
}