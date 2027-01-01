import bcrypt from 'bcryptjs';
import { Router } from 'express';
import mongoose from 'mongoose';
import { ORDER_STATUSES } from '../constants.js';
import { requireAccount, signIn } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { Order, Owner, User } from '../models/index.js';
import { assert, isMobile, isPassword, PASSWORD_RULE, roundMoney, str, text, today } from '../utils.js';

const router = Router();
const PAGE_SIZE = 20;
export const publicOwner = ({ id, ownerName, laundryName }) => ({ id, ownerName, laundryName });

// Works only until the first owner exists.
router.post('/setup', authLimiter, async (req, res) => {
  assert(!(await Owner.exists({})), 'An owner account already exists.', 409);
  const ownerName = text(req.body.ownerName);
  const laundryName = text(req.body.laundryName);
  const mobile = text(req.body.mobile);
  const password = str(req.body.password);
  assert(ownerName && ownerName.length <= 100, 'Please enter the owner name.');
  assert(laundryName && laundryName.length <= 150, 'Please enter the laundry name.');
  assert(isMobile(mobile), 'Mobile number must be 10 digits.');
  assert(isPassword(password), PASSWORD_RULE);
  assert(!(await User.exists({ mobile })), 'This mobile number is already registered to a customer.', 409);
  const owner = await Owner.create({ ownerName, laundryName, mobile, password: await bcrypt.hash(password, 10) });
  signIn(res, 'owner', owner);
  res.status(201).json({ owner: publicOwner(owner) });
});

router.use(requireAccount('owner'));

// Bookings that should be collected today, or should have been already.
const pickupsDue = () => ({ status: 'Pending', pickupDate: { $lte: today() } });
const CUSTOMER = ['user', 'name mobile email address'];

router.get('/stats', async (_req, res) => {
  const groups = await Order.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 }, amount: { $sum: '$totalAmount' } } },
  ]);
  const byStatus = Object.fromEntries(ORDER_STATUSES.map((s) => [s, 0]));
  for (const g of groups) byStatus[g._id] = g.count;
  res.json({
    totalOrders: groups.reduce((sum, g) => sum + g.count, 0),
    totalRevenue: roundMoney(groups.reduce((sum, g) => sum + g.amount, 0)),
    byStatus,
    pickupsDue: await Order.countDocuments(pickupsDue()),
  });
});

router.get('/orders', async (req, res) => {
  const filter = req.query.due === '1' ? pickupsDue() : {};
  const status = str(req.query.status);
  const search = text(req.query.search);
  if (status) {
    assert(ORDER_STATUSES.includes(status), 'Unknown status.');
    filter.status = status;
  }
  if (search) {
    assert(/^\d{1,12}$/.test(search), 'Search by order number, for example 12.');
    filter.orderNumber = Number(search);
  }
  const page = Math.max(1, Math.min(100000, parseInt(str(req.query.page), 10) || 1));
  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ orderNumber: -1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE)
      .populate(...CUSTOMER),
    Order.countDocuments(filter),
  ]);
  res.json({ orders, total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) });
});

router.get('/orders/:id', async (req, res) => {
  const order = mongoose.isValidObjectId(req.params.id)
    && (await Order.findById(req.params.id).populate(...CUSTOMER));
  assert(order, 'Order not found.', 404);
  res.json({ order });
});

router.patch('/orders/:id/status', async (req, res) => {
  const status = str(req.body.status);
  assert(ORDER_STATUSES.includes(status), 'Unknown status.');
  const order = mongoose.isValidObjectId(req.params.id)
    && (await Order.findByIdAndUpdate(req.params.id, { status }, { returnDocument: 'after' })
      .populate(...CUSTOMER));
  assert(order, 'Order not found.', 404);
  res.json({ order });
});

export default router;
