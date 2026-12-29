import { describe, expect, it } from 'vitest';
import { addMonths, ageOn, minutesToTime, timeToMinutes, todayString } from '../../src/lib/time.js';

describe('time helpers', () => {
  it('turns a clock time into minutes', () => {
    expect(timeToMinutes('00:00')).toBe(0);
    expect(timeToMinutes('23:00')).toBe(1380);
    expect(timeToMinutes('23:59')).toBe(1439);
  });

  it('turns minutes back into a clock time', () => {
    expect(minutesToTime(0)).toBe('00:00');
    expect(minutesToTime(420)).toBe('07:00');
    expect(minutesToTime(1439)).toBe('23:59');
  });

  it('uses the date in India, not in UTC', () => {
    // 19:00 UTC on 31 December is already 00:30 on 1 January in India.
    expect(todayString(new Date('2026-12-31T19:00:00Z'))).toBe('2027-01-01');
  });

  it('counts a birthday only once it arrives', () => {
    expect(ageOn('2008-12-29', '2026-12-28')).toBe(17);
    expect(ageOn('2008-12-29', '2026-12-29')).toBe(18);
  });

  it('handles a 29 February birthday', () => {
    expect(ageOn('2008-02-29', '2026-02-28')).toBe(17);
    expect(ageOn('2008-02-29', '2026-03-01')).toBe(18);
  });

  it('adds months across a new year', () => {
    expect(addMonths('2026-12-29', 12)).toBe('2027-12-29');
    expect(addMonths('2026-11-15', 2)).toBe('2027-01-15');
  });
});