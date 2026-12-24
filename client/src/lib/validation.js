import { PASSWORD_MAX_BYTES, PASSWORD_MIN_LENGTH } from './constants.js';

// Each function returns a message, or '' when the value is fine.
// These give instant feedback; the server checks again and has the last word.

// Something, an @, something, a dot, something. No spaces. Deliberately loose:
// the real proof of an email is receiving mail, which comes in a later release.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(value) {
  const email = value.trim();
  if (!email) return 'Enter your email address.';
  if (email.length > 254) return 'Email is too long.';
  if (!EMAIL_PATTERN.test(email)) return 'Enter a valid email address.';
  return '';
}

export function validateNewPassword(value) {
  if (value.length < PASSWORD_MIN_LENGTH) {
    return `Use at least ${PASSWORD_MIN_LENGTH} characters.`;
  }
  // Count bytes, not characters: one emoji is 4 bytes.
  if (new TextEncoder().encode(value).length > PASSWORD_MAX_BYTES) {
    return `Use at most ${PASSWORD_MAX_BYTES} characters.`;
  }
  return '';
}

// On the login form we only need something to compare, not a rule check.
export function validateLoginPassword(value) {
  return value ? '' : 'Enter your password.';
}

export function validateAge(isChecked) {
  return isChecked ? '' : 'You must be 18 or older to use Settle.';
}