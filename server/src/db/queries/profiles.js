// Registration creates the profile row empty; onboarding fills it in step by step.
export async function insertEmptyProfile(db, userId) {
  await db.query('INSERT INTO profiles (user_id) VALUES ($1)', [userId]);
}

// What the app needs to decide where to send a logged-in user.
export async function findOnboardingState(db, userId) {
  const result = await db.query(
    `SELECT onboarding_step, profile_completed_at IS NOT NULL AS profile_complete
     FROM profiles WHERE user_id = $1`,
    [userId],
  );
  return result.rows[0] ?? null;
}

// Dates are fetched as text, so no time zone can shift them.
export async function findProfile(db, userId) {
  const result = await db.query(
    `SELECT full_name, gender, flatmate_gender_pref, city, budget_min, budget_max,
       to_char(move_in_date, 'YYYY-MM-DD') AS move_in_date,
       bedtime_minutes, wake_minutes, cleanliness, guest_frequency,
       smokes, has_pets, ok_with_smokers, ok_with_pets, diet, work_mode,
       to_char(date_of_birth, 'YYYY-MM-DD') AS date_of_birth,
       occupation, workplace, bio, tags, photo_url, is_discoverable, onboarding_step,
       profile_completed_at IS NOT NULL AS profile_complete
     FROM profiles WHERE user_id = $1`,
    [userId],
  );
  return result.rows[0] ?? null;
}

export async function findProfileForUpdate(db, userId) {
  const result = await db.query(
    `SELECT city, onboarding_step, photo_url,
       profile_completed_at IS NOT NULL AS profile_complete
     FROM profiles WHERE user_id = $1 FOR UPDATE`,
    [userId],
  );
  return result.rows[0] ?? null;
}

export async function saveBasics(db, userId, data) {
  await db.query(
    `UPDATE profiles SET full_name = $2, gender = $3, flatmate_gender_pref = $4, city = $5
     WHERE user_id = $1`,
    [userId, data.fullName, data.gender, data.flatmateGenderPref, data.city],
  );
}

export async function saveSearchCriteria(db, userId, data) {
  await db.query(
    'UPDATE profiles SET budget_min = $2, budget_max = $3, move_in_date = $4 WHERE user_id = $1',
    [userId, data.budgetMin, data.budgetMax, data.moveInDate],
  );
}

export async function saveRhythm(db, userId, data) {
  await db.query(
    `UPDATE profiles SET bedtime_minutes = $2, wake_minutes = $3, cleanliness = $4,
       guest_frequency = $5
     WHERE user_id = $1`,
    [userId, data.bedtimeMinutes, data.wakeMinutes, data.cleanliness, data.guestFrequency],
  );
}

export async function saveHabits(db, userId, data) {
  await db.query(
    `UPDATE profiles SET smokes = $2, has_pets = $3, ok_with_smokers = $4, ok_with_pets = $5,
       diet = $6, work_mode = $7
     WHERE user_id = $1`,
    [userId, data.smokes, data.hasPets, data.okWithSmokers, data.okWithPets, data.diet, data.workMode],
  );
}

// Moves the bookmark forward, never backward.
export async function advanceOnboardingStep(db, userId, step) {
  const result = await db.query(
    `UPDATE profiles SET onboarding_step = GREATEST(onboarding_step, $2::smallint)
     WHERE user_id = $1 RETURNING onboarding_step`,
    [userId, step],
  );
  return result.rows[0].onboarding_step;
}

// Used after a city change, only while onboarding is unfinished.
export async function rewindToAreasStep(db, userId) {
  await db.query(
    `UPDATE profiles SET onboarding_step = LEAST(onboarding_step, 2)
     WHERE user_id = $1 AND profile_completed_at IS NULL`,
    [userId],
  );
}
export async function findPhotoPublicId(db, userId) {
  const result = await db.query('SELECT photo_public_id FROM profiles WHERE user_id = $1', [userId]);
  return result.rows[0]?.photo_public_id ?? null;
}

export async function savePhotoOnProfile(db, userId, { url, publicId }) {
  await db.query('UPDATE profiles SET photo_url = $2, photo_public_id = $3 WHERE user_id = $1', [
    userId,
    url,
    publicId,
  ]);
}
export async function saveIdentity(db, userId, data) {
  await db.query(
    `UPDATE profiles SET date_of_birth = $2, occupation = $3, workplace = $4, bio = $5,
       tags = $6, profile_completed_at = COALESCE(profile_completed_at, now())
     WHERE user_id = $1`,
    [userId, data.dateOfBirth, data.occupation, data.workplace, data.bio, data.tags],
  );
}
export async function setDiscoverable(db, userId, isDiscoverable) {
  await db.query('UPDATE profiles SET is_discoverable = $2 WHERE user_id = $1', [
    userId,
    isDiscoverable,
  ]);
}