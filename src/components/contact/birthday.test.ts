// node --test src/components/contact/birthday.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseBirthday, validateBirthday, formatBirthday } from './birthday.ts';

test('parses the formats imports use', () => {
  assert.deepEqual(parseBirthday('14/03'), { day: 14, month: 3 });
  assert.deepEqual(parseBirthday('14/03/1990'), { day: 14, month: 3, year: 1990 });
  assert.deepEqual(parseBirthday('1990-03-14'), { year: 1990, month: 3, day: 14 });
  assert.deepEqual(parseBirthday('1990-03-14T00:00:00Z'), { year: 1990, month: 3, day: 14 });
  assert.equal(parseBirthday(''), null);
  assert.equal(parseBirthday('31/02'), null);
  assert.equal(parseBirthday('NN (Incomplete)'), null);
});

test('29 February needs a leap year only when a year is given', () => {
  assert.equal(validateBirthday({ day: 29, month: 2 }), null);
  assert.notEqual(validateBirthday({ day: 29, month: 2, year: 2023 }), null);
  assert.equal(validateBirthday({ day: 29, month: 2, year: 2024 }), null);
});

test('rejects future and pre-1900 years and a missing month', () => {
  assert.notEqual(validateBirthday({ day: 1, month: 1, year: 1899 }), null);
  assert.notEqual(validateBirthday({ day: 1, month: 1, year: 2999 }), null);
  assert.notEqual(validateBirthday({ day: 1, month: 0 }), null);
});

test('formats like the API display field', () => {
  assert.equal(formatBirthday({ day: 4, month: 7 }), '04/07');
  assert.equal(formatBirthday({ day: 4, month: 7, year: 2001 }), '04/07/2001');
  assert.equal(formatBirthday(null), '');
});
