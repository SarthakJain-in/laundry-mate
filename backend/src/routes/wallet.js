import { Router } from 'express';
import { requireAccount } from '../middleware/auth.js';
import { User, WalletTransaction } from '../models/index.js';
import { assert } from '../utils.js';

const router = Router();
router.use(requireAccount('user'));

router.get('/', async (req, res) => {
  const transactions = await WalletTransaction.find({ user: req.user.id }).sort({ _id: -1 });
  res.json({ balance: req.user.wallet, transactions });
});

// Demo only: adds balance without taking a real payment.
router.post('/add', async (req, res) => {
  const amount = Number(req.body.amount);
  assert(Number.isInteger(amount) && amount >= 1 && amount <= 10000, 'Enter a whole amount from 1 to 10000.');
  const user = await User.findByIdAndUpdate(
    req.user.id, { $inc: { wallet: amount } }, { returnDocument: 'after' },
  );
  const transaction = await WalletTransaction.create({ user: user.id, amount, note: 'Demo money added' });
  res.status(201).json({ balance: user.wallet, transaction });
});

export default router;
