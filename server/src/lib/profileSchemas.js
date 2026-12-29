import { z } from 'zod';
import {
  BUDGET_MAX_RUPEES,
  BUDGET_MIN_RUPEES,
  DIETS,
  GENDER_PREFS,
  GENDERS,
  GUEST_FREQUENCIES,
  MAX_LOCALITIES,
  MAX_TAGS,
  MIN_AGE,
  MOVE_IN_MAX_MONTHS,
  WORK_MODES,
} from './constants.js';
import { addMonths, ageOn, todayString } from './time.js';

// ---- Small reusable pieces ----

const budget = z
  .int({ error: 'Enter a whole number of rupees.' })
  .min(BUDGET_MIN_RUPEES, `Budget starts at ₹${BUDGET_MIN_RUPEES}.`)
  .max(BUDGET_MAX_RUPEES, `Budget can be at most ₹${BUDGET_MAX_RUPEES}.`);

const clockTime = z
  .string({ error: 'Choose a time.' })
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use a 24-hour time like 23:00.');

const yesNo = z.boolean({ error: 'Choose yes or no.' });

// Optional text: missing or empty is stored as null.
const optionalText = (max) =>
  z
    .string()
    .trim()
    .max(max, `Use at most ${max} characters.`)
    .nullable()
    .default(null)
    .transform((value) => value || null);

// ---- One schema per onboarding step ----

const step1 = z.object({
  fullName: z
    .string({ error: 'Enter your full name.' })
    .trim()
    .min(2, 'Enter your full name.')
    .max(80, 'Use at most 80 characters.'),
  gender: z.enum(GENDERS, { error: 'Choose your gender.' }),
  flatmateGenderPref: z.enum(GENDER_PREFS, { error: 'Choose who you want to live with.' }),
  city: z.string({ error: 'Choose a city.' }).trim().min(1, 'Choose a city.').max(80),
});

const step2 = z
  .object({
    budgetMin: budget,
    budgetMax: budget,
    localityIds: z
      .array(z.uuid({ error: 'Unknown area.' }), { error: 'Choose your areas.' })
      .min(1, 'Choose at least one area.')
      .max(MAX_LOCALITIES, `Choose at most ${MAX_LOCALITIES} areas.`)
      .refine((ids) => new Set(ids).size === ids.length, 'Choose each area only once.'),
    moveInDate: z.iso
      .date({ error: 'Choose a move-in date.' })
      .refine((date) => date >= todayString(), 'The date cannot be in the past.')
      .refine(
        (date) => date <= addMonths(todayString(), MOVE_IN_MAX_MONTHS),
        'Choose a date within 12 months.',
      ),
  })
  .refine((data) => data.budgetMax >= data.budgetMin, {
    path: ['budgetMax'],
    message: 'Maximum must be at least the minimum.',
  });

const step3 = z.object({
  bedtime: clockTime,
  wakeTime: clockTime,
  cleanliness: z
    .int({ error: 'Choose a level.' })
    .min(1, 'Choose a level from 1 to 5.')
    .max(5, 'Choose a level from 1 to 5.'),
  guestFrequency: z.enum(GUEST_FREQUENCIES, { error: 'Choose how often you have guests.' }),
});

const step4 = z.object({
  smokes: yesNo,
  hasPets: yesNo,
  okWithSmokers: yesNo,
  okWithPets: yesNo,
  diet: z.enum(DIETS).nullable().default(null),
  workMode: z.enum(WORK_MODES).nullable().default(null),
});

const step5 = z.object({
  dateOfBirth: z.iso
    .date({ error: 'Enter your date of birth.' })
    .refine(
      (date) => ageOn(date, todayString()) >= MIN_AGE,
      'You must be 18 or older to use Settle',
    ),
  occupation: z
    .string({ error: 'Enter your job title.' })
    .trim()
    .min(1, 'Enter your job title.')
    .max(80, 'Use at most 80 characters.'),
  workplace: optionalText(80),
  bio: optionalText(200),
  tags: z
    .array(z.string().trim().min(1).max(24, 'Each tag can be 24 characters.'))
    .max(MAX_TAGS, `Choose at most ${MAX_TAGS} tags.`)
    .default([]),
});

export const stepSchemas = { 1: step1, 2: step2, 3: step3, 4: step4, 5: step5 };