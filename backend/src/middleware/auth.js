import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { Owner, User } from '../models/index.js';
import { HttpError } from '../utils.js';

const WEEK = 7 * 24 * 60 * 60;
const cookieOptions = { httpOnly: true, sameSite: 'strict', secure: config.isProduction, path: '/' };

// One session per browser: signing in as the owner or a customer replaces the other.
const COOKIE = 'lm_session';

export function signIn(res, role, account) {
  const token = jwt.sign(
    { sub: account.id, role, v: account.tokenVersion ?? 0 }, config.jwtSecret, { expiresIn: WEEK },
  );
  res.cookie(COOKIE, token, { ...cookieOptions, maxAge: WEEK * 1000 });
}

export const signOut = (res) => res.clearCookie(COOKIE, cookieOptions);

export async function findAccount(req, role) {
  let payload;
  try {
    payload = jwt.verify(req.cookies[COOKIE] ?? '', config.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    return null;
  }
  if (payload.role !== role) return null;
  const account = await (role === 'user' ? User : Owner).findById(payload.sub);
  return account && (account.tokenVersion ?? 0) === payload.v ? account : null;
}

export const requireAccount = (role) => async (req, _res, next) => {
  req[role] = await findAccount(req, role);
  if (!req[role]) throw new HttpError(401, 'Please log in to continue.');
  next();
};
