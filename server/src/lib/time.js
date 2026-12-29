import { APP_TIME_ZONE, MINUTES_PER_HOUR } from './constants.js';

function twoDigits(number) {
  return String(number).padStart(2, '0');
}

// "23:00" -> 1380. The input must already be checked.
export function timeToMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * MINUTES_PER_HOUR + minutes;
}

// 1380 -> "23:00"
export function minutesToTime(total) {
  const hours = Math.floor(total / MINUTES_PER_HOUR);
  const minutes = total % MINUTES_PER_HOUR;
  return `${twoDigits(hours)}:${twoDigits(minutes)}`;
}

// Today's date in India, as "YYYY-MM-DD".
export function todayString(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: APP_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function ageOn(dateOfBirth, today) {
  const [birthYear, birthMonth, birthDay] = dateOfBirth.split('-').map(Number);
  const [year, month, day] = today.split('-').map(Number);
  const hadBirthday = month > birthMonth || (month === birthMonth && day >= birthDay);
  return year - birthYear - (hadBirthday ? 0 : 1);
}

export function addMonths(date, months) {
  const [year, month, day] = date.split('-').map(Number);
  const result = new Date(Date.UTC(year, month - 1 + months, day));
  return result.toISOString().slice(0, 10);
}