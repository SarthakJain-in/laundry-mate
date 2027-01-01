import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { requireAccount, signIn, signOut } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { Order, Owner, User, WalletTransaction } from '../models/index.js';
import { assert, isEmail, isMobile, isPassword, PASSWORD_RULE, str, text } from '../utils.js';

export const publicUser = ({ id, name, mobile, email, address, wallet }) =>
  ({ id, name, mobile, email, address, wallet });

// The login page is shared, so a mobile number may belong to the owner or a customer, not both.
export async function assertMobileIsNotOwners(mobile) {
  assert(!(await Owner.exists({ mobile })), 'This mobile number is already registered.', 409);
}

const router = Router();
router.use(requireAccount('user'));

async function checkPassword(user, password, message) {
  const { password: hash } = await User.findById(user.id).select('+password');
  // 400, not 401: the session is still valid, only the typed password is wrong.
  assert(await bcrypt.compare(str(password), hash), message);
}

router.put('/', async (req, res) => {
  const name = text(req.body.name);
  const mobile = text(req.body.mobile);
  const email = text(req.body.email);
  const address = text(req.body.address);
  assert(name && name.length <= 100, 'Please enter your name.');
  assert(isMobile(mobile), 'Mobile number must be 10 digits.');
  assert(isEmail(email), 'Please enter a valid email address.');
  assert(address && address.length <= 500, 'Please enter your address (up to 500 characters).');
  await assertMobileIsNotOwners(mobile);

  const user = await User.findByIdAndUpdate(
    req.user.id, { name, mobile, email, address }, { returnDocument: 'after', runValidators: true },
  );
  res.json({ user: publicUser(user) });
});

router.put('/password', authLimiter, async (req, res) => {
  const newPassword = str(req.body.newPassword);
  await checkPassword(req.user, req.body.currentPassword, 'Current password is incorrect.');
  assert(isPassword(newPassword), PASSWORD_RULE);
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { password: await bcrypt.hash(newPassword, 10), $inc: { tokenVersion: 1 } },
    { returnDocument: 'after' },
  );
  signIn(res, 'user', user);
  res.json({ message: 'Password changed successfully.' });
});

router.delete('/', authLimiter, async (req, res) => {
  await checkPassword(req.user, req.body?.password, 'Incorrect password.');
  await User.deleteOne({ _id: req.user.id });
  await Promise.all([
    Order.deleteMany({ user: req.user.id }),
    WalletTransaction.deleteMany({ user: req.user.id }),
  ]);
  signOut(res);
  res.status(204).end();
});

export default router;
