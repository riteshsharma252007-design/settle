export const APP_NAME = 'Settle';

// Cities that are open for sign-ups. TEMPORARY: this will be read from data
// once the server can list cities (UI/UX Specification: never name a city that is not live).
export const LIVE_CITIES = ['Bengaluru'];

// The same rules the server enforces (see the Backend Schema, field validation).
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_BYTES = 72; // bcrypt ignores everything after 72 bytes