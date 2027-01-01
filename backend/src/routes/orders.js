import { Router } from 'express';
import mongoose from 'mongoose';
import {
  DELIVERY_OPTIONS, EXPRESS_CHARGE, FIRST_ORDER_DISCOUNT, PAYMENT_METHODS, PICKUP_SLOTS,
} from '../constants.js';
import { requireAccount } from '../middleware/auth.js';
import { nextOrderNumber, Order, Service, User, WalletTransaction } from '../models/index.js';
import { assert, isDate, roundMoney, str, today } from '../utils.js';

const router = Router();
router.use(requireAccount('user'));

// The price is always worked out here; amounts sent by the browser are never trusted.
async function buildQuote(userId, body) {
  const serviceId = str(body.serviceId);
  const service = mongoose.isValidObjectId(serviceId) && (await Service.findById(serviceId));
  assert(service, 'Service not found.', 404);

  const quantity = Number(body.quantity);
  assert(Number.isInteger(quantity) && quantity >= 1 && quantity <= 100, 'Quantity must be 1 to 100 kg.');
  const deliveryPreference = str(body.deliveryPreference);
  assert(DELIVERY_OPTIONS.includes(deliveryPreference), 'Please choose a delivery option.');

  const subtotal = roundMoney(service.price * quantity);
  const isFirstOrder = !(await Order.exists({ user: userId }));
  const discount = isFirstOrder ? roundMoney(subtotal * FIRST_ORDER_DISCOUNT) : 0;
  const deliveryCharge = deliveryPreference === 'Express Delivery' ? EXPRESS_CHARGE : 0;
  return {
    service: service._id,
    serviceName: service.name,
    price: service.price,
    quantity,
    deliveryPreference,
    subtotal,
    discount,
    deliveryCharge,
    totalAmount: roundMoney(subtotal - discount + deliveryCharge),
  };
}

router.post('/quote', async (req, res) => {
  res.json({ quote: await buildQuote(req.user.id, req.body) });
});

router.post('/', async (req, res) => {
  const pickupDate = str(req.body.pickupDate);
  const pickupTime = str(req.body.pickupTime);
  const paymentMethod = str(req.body.paymentMethod);
  const requestId = str(req.body.requestId);
  assert(isDate(pickupDate) && pickupDate >= today(), 'Please choose a pickup date from today onwards.');
  assert(PICKUP_SLOTS.includes(pickupTime), 'Please choose a pickup time.');
  assert(PAYMENT_METHODS.includes(paymentMethod), 'Please choose a payment method.');
  assert(requestId.length >= 8 && requestId.length <= 64, 'Invalid request. Please start the booking again.');

  const existing = await Order.findOne({ user: req.user.id, requestId });
  if (existing) return res.json({ order: existing });

  const quote = await buildQuote(req.user.id, req.body);
  const orderId = new mongoose.Types.ObjectId();
  const isWallet = paymentMethod === 'Wallet';

  // A standalone MongoDB has no transactions, so the wallet is charged in one
  // conditional update (never below zero) and refunded if the order cannot be saved.
  if (isWallet) {
    const charged = await User.findOneAndUpdate(
      { _id: req.user.id, wallet: { $gte: quote.totalAmount } },
      { $inc: { wallet: -quote.totalAmount } },
    );
    assert(charged, 'Wallet balance is not enough.');
  }

  let order;
  try {
    order = await Order.create({
      ...quote, _id: orderId, orderNumber: await nextOrderNumber(), requestId,
      user: req.user.id, pickupDate, pickupTime, paymentMethod,
    });
  } catch (error) {
    if (isWallet) await User.updateOne({ _id: req.user.id }, { $inc: { wallet: quote.totalAmount } });
    const duplicate = error.code === 11000 && (await Order.findOne({ user: req.user.id, requestId }));
    if (duplicate) return res.json({ order: duplicate });
    throw error;
  }

  if (isWallet) {
    await WalletTransaction.create({
      user: req.user.id, amount: -quote.totalAmount, note: `Payment for order #${order.orderNumber}`,
    });
  }
  res.status(201).json({ order });
});

router.get('/', async (req, res) => {
  res.json({ orders: await Order.find({ user: req.user.id }).sort({ orderNumber: -1 }) });
});

router.get('/:orderNumber', async (req, res) => {
  const orderNumber = Number(req.params.orderNumber);
  const order = Number.isSafeInteger(orderNumber) && (await Order.findOne({ orderNumber, user: req.user.id }));
  assert(order, 'Order not found.', 404);
  res.json({ order });
});

export default router;
