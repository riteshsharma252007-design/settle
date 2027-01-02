// Builds "YYYY-MM-DD" from the user's own clock.
export function toDateString(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function daysFromToday(days) {
  const now = new Date();
  return toDateString(new Date(now.getFullYear(), now.getMonth(), now.getDate() + days));
}

export function firstOfNextMonth() {
  const now = new Date();
  return toDateString(new Date(now.getFullYear(), now.getMonth() + 1, 1));
}

export function oneYearFromToday() {
  const now = new Date();
  return toDateString(new Date(now.getFullYear() + 1, now.getMonth(), now.getDate()));
}
export function yearsAgo(years) {
  const now = new Date();
  return toDateString(new Date(now.getFullYear() - years, now.getMonth(), now.getDate()));
}

export function ageOn(dateOfBirth) {
  const [year, month, day] = dateOfBirth.split('-').map(Number);
  const now = new Date();
  const hadBirthday =
    now.getMonth() + 1 > month || (now.getMonth() + 1 === month && now.getDate() >= day);
  return now.getFullYear() - year - (hadBirthday ? 0 : 1);
}