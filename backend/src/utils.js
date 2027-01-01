export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Request values can be objects such as {"$ne": ""}; only ever pass strings to queries.
export const str = (value) => (typeof value === 'string' ? value : '');
export const text = (value) => str(value).trim();

export function assert(condition, message, status = 400) {
  if (!condition) throw new HttpError(status, message);
}

export const isMobile = (value) => /^[0-9]{10}$/.test(value);
export const isEmail = (value) => value.length <= 150 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
// bcrypt only uses the first 72 bytes of a password.
export const isPassword = (value) =>
  value.length >= 6 && Buffer.byteLength(value) <= 72 && value === value.trim();
export const PASSWORD_RULE = 'Password must be 6 to 72 characters, with no spaces at the start or end.';

export const roundMoney = (value) => Math.round(value * 100) / 100;

export function today() {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}

export function isDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(value);
}
