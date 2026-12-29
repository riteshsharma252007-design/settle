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