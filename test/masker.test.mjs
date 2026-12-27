import test from 'node:test';
import assert from 'node:assert/strict';
import { maskRow, checkDrift } from '../src/masker.mjs';

test('maskRow redacts email, SSN, IBAN, and phone inline', () => {
  const raw = {
    id: 1,
    email: 'alice@example.com',
    ssn: '123-45-6789',
    iban: 'DE89370400440532013000',
    phone: '415-555-1234'
  };
  const masked = maskRow(raw);
  assert.equal(masked.email, '[EMAIL_REDACTED]');
  assert.equal(masked.ssn, '[SSN_REDACTED]');
  assert.equal(masked.iban, '[IBAN_REDACTED]');
  assert.equal(masked.phone, '[PHONE_REDACTED]');
  assert.equal(checkDrift([masked]).ok, true);
});

test('checkDrift catches unmasked PII in CI', () => {
  const res = checkDrift([{ email: 'bob@corp.io' }]);
  assert.equal(res.ok, false);
  assert.equal(res.leaks[0].type, 'EMAIL');
});
