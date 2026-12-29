import { describe, expect, it } from 'vitest';
import { stepSchemas } from '../../src/lib/profileSchemas.js';
import { addMonths, todayString } from '../../src/lib/time.js';

const AREA = '3f0c2b8e-1d2a-4c6b-9a1e-5b7f0d9c4a11';

const good = {
  1: { fullName: 'Asha Rao', gender: 'woman', flatmateGenderPref: 'anyone', city: 'Bengaluru' },
  2: { budgetMin: 14000, budgetMax: 22000, localityIds: [AREA], moveInDate: todayString() },
  3: { bedtime: '23:00', wakeTime: '07:00', cleanliness: 4, guestFrequency: 'sometimes' },
  4: { smokes: false, hasPets: false, okWithSmokers: false, okWithPets: true },
  5: { dateOfBirth: '2000-05-10', occupation: 'Designer' },
};

// The names of the fields that were rejected, in alphabetical order.
function badFields(step, changes) {
  const result = stepSchemas[step].safeParse({ ...good[step], ...changes });
  if (result.success) return [];
  return [...new Set(result.error.issues.map((issue) => issue.path.join('.')))].sort();
}

describe('onboarding rules', () => {
  it('accepts a good answer for every step', () => {
    for (const step of [1, 2, 3, 4, 5]) {
      expect(badFields(step, {})).toEqual([]);
    }
  });

  it('rejects bad basics', () => {
    const changes = { fullName: 'A', gender: 'robot', flatmateGenderPref: undefined, city: ' ' };
    expect(badFields(1, changes)).toEqual(['city', 'flatmateGenderPref', 'fullName', 'gender']);
  });

  it('rejects a maximum below the minimum', () => {
    expect(badFields(2, { budgetMax: 13000 })).toEqual(['budgetMax']);
  });

  it('rejects no areas, repeated areas and a past date', () => {
    expect(badFields(2, { localityIds: [], moveInDate: '2020-01-01' })).toEqual([
      'localityIds',
      'moveInDate',
    ]);
    expect(badFields(2, { localityIds: [AREA, AREA] })).toEqual(['localityIds']);
  });

  it('rejects a move-in date more than 12 months away', () => {
    const tooLate = addMonths(todayString(), 13);
    expect(badFields(2, { moveInDate: tooLate })).toEqual(['moveInDate']);
  });

  it('rejects a bad daily rhythm', () => {
    const changes = { bedtime: '24:00', wakeTime: '7:00', cleanliness: 7, guestFrequency: 'daily' };
    expect(badFields(3, changes)).toEqual([
      'bedtime',
      'cleanliness',
      'guestFrequency',
      'wakeTime',
    ]);
  });

  it('wants real true or false for habits', () => {
    expect(badFields(4, { smokes: 'no', okWithPets: undefined })).toEqual(['okWithPets', 'smokes']);
  });

  it('rejects someone under 18', () => {
    const seventeen = addMonths(todayString(), -12 * 17);
    expect(badFields(5, { dateOfBirth: seventeen })).toEqual(['dateOfBirth']);
  });

  it('fills in the optional fields', () => {
    const data = stepSchemas[5].parse(good[5]);
    expect(data).toMatchObject({ workplace: null, bio: null, tags: [] });
  });

  it('rejects a long bio and too many tags', () => {
    const changes = { bio: 'a'.repeat(201), tags: ['1', '2', '3', '4', '5', '6', '7'] };
    expect(badFields(5, changes)).toEqual(['bio', 'tags']);
  });
});