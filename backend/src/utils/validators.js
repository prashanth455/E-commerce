function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

function isValidPhone(phone) {
  return typeof phone === 'string' && /^[0-9+\-\s()]{7,20}$/.test(phone.trim());
}

function isPositiveNumber(val) {
  const n = Number(val);
  return Number.isFinite(n) && n > 0;
}

function isNonNegativeInt(val) {
  const n = Number(val);
  return Number.isInteger(n) && n >= 0;
}

function requireFields(body, fields) {
  const missing = fields.filter((f) => body[f] === undefined || body[f] === null || String(body[f]).trim() === '');
  return missing;
}

module.exports = {
  isValidEmail,
  isValidPhone,
  isPositiveNumber,
  isNonNegativeInt,
  requireFields,
};
