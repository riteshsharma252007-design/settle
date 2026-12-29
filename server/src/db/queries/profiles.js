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