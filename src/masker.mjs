const EMAIL_RE = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const SSN_RE = /\b\d{3}[-\s]\d{2}[-\s]\d{4}\b/g;
const IBAN_RE = /\b[A-Z]{2}\d{2}(?:[ \t]?[A-Z0-9]{4}){2,7}(?:[ \t]?[A-Z0-9]{1,4})?\b/g;
const PHONE_RE = /(?:\+?1[-.\s]*)?(?:\(\d{3}\)|\b\d{3}\b)[-.\s]*\d{3}[-.\s]*\d{4}\b/g;

export function maskText(input) {
  if (typeof input !== 'string') return input;
  return input
    .replace(EMAIL_RE, '[EMAIL_REDACTED]')
    .replace(SSN_RE, '[SSN_REDACTED]')
    .replace(IBAN_RE, '[IBAN_REDACTED]')
    .replace(PHONE_RE, '[PHONE_REDACTED]');
}

export function maskRow(root, maxDepth = 64) {
  if (!root || typeof root !== 'object') return root;

  function cloneAndMask(item, depth) {
    if (depth > maxDepth) return item;
    if (!item || typeof item !== 'object') return item;
    if (Array.isArray(item)) {
      return item.map(x => cloneAndMask(x, depth + 1));
    }
    const out = {};
    for (const [k, v] of Object.entries(item)) {
      const maskedKey = maskText(k);
      let maskedVal;
      if (typeof v === 'string') maskedVal = maskText(v);
      else if (v && typeof v === 'object') maskedVal = cloneAndMask(v, depth + 1);
      else maskedVal = v;
      out[maskedKey] = maskedVal;
    }
    return out;
  }

  return cloneAndMask(root, 0);
}

export function checkDrift(rows) {
  const leaks = [];
  const list = Array.isArray(rows) ? rows : [rows];
  list.forEach((row, idx) => {
    const str = typeof row === 'string' ? row : JSON.stringify(row);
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
