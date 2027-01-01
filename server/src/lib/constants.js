// Every number or name used in more than one place lives here, so a change
// is made once. No magic numbers elsewhere (TRD section 16).

export const BCRYPT_COST = 12;
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 72; // bcrypt ignores everything after 72 bytes

export const ACCESS_TOKEN_MINUTES = 15;
export const REFRESH_TOKEN_DAYS = 30;

export const MS_PER_MINUTE = 60 * 1000;
export const MS_PER_DAY = 24 * 60 * MS_PER_MINUTE;

// Cookie names.
export const ACCESS_COOKIE = 'access_token';
export const REFRESH_COOKIE = 'refresh_token';
export const RATE_LIMIT_WINDOW_MINUTES = 15;
export const AUTH_RATE_LIMIT_MAX = 10;
export const API_RATE_LIMIT_MAX = 300;

// "Today" means today in India, wherever the server runs.
export const APP_TIME_ZONE = 'Asia/Kolkata';
export const MINUTES_PER_HOUR = 60;
export const MIN_AGE = 18;

export const BUDGET_MIN_RUPEES = 3000;
export const BUDGET_MAX_RUPEES = 100000;
export const MAX_LOCALITIES = 10;
export const MOVE_IN_MAX_MONTHS = 12;
export const MAX_TAGS = 6;

// These must match the enum types in migration 001.
export const GENDERS = ['woman', 'man', 'non_binary', 'prefer_not_to_say'];
export const GENDER_PREFS = ['anyone', 'women_only', 'men_only'];
export const GUEST_FREQUENCIES = ['rarely', 'sometimes', 'often'];
export const DIETS = ['vegetarian', 'non_vegetarian', 'eggetarian', 'vegan', 'flexible'];
export const WORK_MODES = ['work_from_home', 'hybrid', 'office', 'studying'];

export const PHOTO_MAX_BYTES = 5 * 1024 * 1024; // 5 MB
export const PHOTO_MAX_WIDTH = 1080;
export const PHOTO_FOLDER = 'settle/profiles';
export const LAST_ONBOARDING_STEP = 5;