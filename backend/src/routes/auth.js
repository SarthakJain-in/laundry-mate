import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { findAccount, signIn, signOut } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { Owner, User } from '../models/index.js';
import { assert, HttpError, isEmail, isMobile, isPassword, PASSWORD_RULE, str, text } from '../utils.js';
import { publicOwner } from './owner.js';
import { assertMobileIsNotOwners, publicUser } from './profile.js';

const router = Router();

router.post('/signup', authLimiter, async (req, res) => {
  const name = text(req.body.name);
  const mobile = text(req.body.mobile);
  const email = text(req.body.email);
  const password = str(req.body.password);
  assert(name && name.length <= 100, 'Please enter your name.');
  assert(isMobile(mobile), 'Mobile number must be 10 digits.');
  assert(!email || isEmail(email), 'Please enter a valid email address.');
  assert(isPassword(password), PASSWORD_RULE);
  await assertMobileIsNotOwners(mobile);

  const user = await User.create({ name, mobile, email, password: await bcrypt.hash(password, 10) });
  signIn(res, 'user', user);
  res.status(201).json({ user: publicUser(user) });
});

// One login for everyone: the account that matches decides which portal opens.
router.post('/login', authLimiter, async (req, res) => {
  const mobile = text(req.body.mobile);
  const password = str(req.body.password);
  for (const [role, Model, toPublic] of [['owner', Owner, publicOwner], ['user', User, publicUser]]) {
    const account = await Model.findOne({ mobile }).select('+password');
    if (account && (await bcrypt.compare(password, account.password))) {
      signIn(res, role, account);
      return res.json({ [role]: toPublic(account) });
    }
  }
  throw new HttpError(401, 'Invalid mobile number or password.');
});

router.post('/logout', (_req, res) => {
  signOut(res);
  res.status(204).end();
});

router.get('/me', async (req, res) => {
  const user = await findAccount(req, 'user');
  const owner = await findAccount(req, 'owner');
  res.json({
    user: user && publicUser(user),
    owner: owner && publicOwner(owner),
    needsSetup: !owner && !(await Owner.exists({})),
  });
});

export default router;
