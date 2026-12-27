const EMAIL_RE = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const SSN_RE = /\b\d{3}-\d{2}-\d{4}\b/g;
const IBAN_RE = /\b[A-Z]{2}\d{2}[A-Z0-9]{11,30}\b/g;
const PHONE_RE = /\b(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}\b/g;

export function maskText(input) {
  if (typeof input !== 'string') return input;
  return input
    .replace(EMAIL_RE, '[EMAIL_REDACTED]')
    .replace(SSN_RE, '[SSN_REDACTED]')
    .replace(IBAN_RE, '[IBAN_REDACTED]')
    .replace(PHONE_RE, '[PHONE_REDACTED]');
}

export function maskRow(row) {
  if (!row || typeof row !== 'object') return row;
  if (Array.isArray(row)) return row.map(maskRow);
  const out = {};
  for (const [k, v] of Object.entries(row)) {
    if (typeof v === 'string') out[k] = maskText(v);
    else if (v && typeof v === 'object') out[k] = maskRow(v);
    else out[k] = v;
  }
  return out;
}

export function checkDrift(rows) {
  const leaks = [];
  const list = Array.isArray(rows) ? rows : [rows];
  list.forEach((row, idx) => {
    const str = JSON.stringify(row);
    if (EMAIL_RE.test(str)) leaks.push({ row: idx, type: 'EMAIL' });
    if (SSN_RE.test(str)) leaks.push({ row: idx, type: 'SSN' });
    if (IBAN_RE.test(str)) leaks.push({ row: idx, type: 'IBAN' });
    if (PHONE_RE.test(str)) leaks.push({ row: idx, type: 'PHONE' });
    EMAIL_RE.lastIndex = 0;
    SSN_RE.lastIndex = 0;
    IBAN_RE.lastIndex = 0;
    PHONE_RE.lastIndex = 0;
  });
  return { ok: leaks.length === 0, leaks };
}
