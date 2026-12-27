import test from 'node:test';
import assert from 'node:assert/strict';
import { maskRow, maskText, checkDrift } from '../src/masker.mjs';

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

test('Issue #1 fixes: redacts PII in JSON object keys', () => {
  const raw = { 'alice@corp.com': 'admin', 'user': 'valid' };
  const masked = maskRow(raw);
  assert.equal(masked['[EMAIL_REDACTED]'], 'admin');
  assert.equal(masked['user'], 'valid');
  assert.equal(masked['alice@corp.com'], undefined);
  assert.equal(checkDrift([masked]).ok, true);
});

test('Issue #1 fixes: redacts spaced IBANs, spaced SSNs, and paren phones', () => {
  assert.equal(maskText('DE89 3704 0044 0532 0130 00'), '[IBAN_REDACTED]');
  assert.equal(maskText('123 45 6789'), '[SSN_REDACTED]');
  assert.equal(maskText('(555) 123-4567'), '[PHONE_REDACTED]');
  assert.equal(maskText('+1 (555) 123-4567'), '[PHONE_REDACTED]');
  assert.equal(maskText('+1-555-123-4567'), '[PHONE_REDACTED]');
});

test('Issue #1 fixes: handles pathological deep nesting without stack overflow', () => {
  let root = {};
  let cur = root;
  for (let i = 0; i < 2000; i++) {
    cur.child = {};
    cur = cur.child;
  }
  cur.email = 'deep@example.com';
  const masked = maskRow(root);
  assert.ok(masked);
});
