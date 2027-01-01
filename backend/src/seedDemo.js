// Fills the database with test accounts and orders: npm run seed:demo
// Safe to run again: it resets only the demo customers below and never touches other accounts.
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { config } from './config.js';
import { EXPRESS_CHARGE, FIRST_ORDER_DISCOUNT, ORDER_STATUSES, PAYMENT_METHODS, PICKUP_SLOTS } from './constants.js';
import { connectDatabase } from './db.js';
import { nextOrderNumber, Order, Owner, Service, User, WalletTransaction } from './models/index.js';
import { roundMoney } from './utils.js';

// Test logins, for local use only.
const DEMO_PASSWORD = 'Test@123';
const DEMO_OWNER = { ownerName: 'Demo Owner', laundryName: 'Fresh Clothes Laundry', mobile: '9999900000' };
const DEMO_CUSTOMERS = [
  { name: 'Asha Demo', mobile: '9999900001', email: 'asha@example.com', address: '12 Gandhi Square, Nagpur', topUp: 5000, orders: 14 },
  { name: 'Ravi Demo', mobile: '9999900002', email: 'ravi@example.com', address: '7 Shivaji Ward, Nagpur', topUp: 3000, orders: 10 },
  // No orders, so the 20% first-order discount can be tried.
  { name: 'Neha Demo', mobile: '9999900003', email: 'neha@example.com', address: '', topUp: 0, orders: 0 },
];

const DAY = 24 * 60 * 60 * 1000;
const dateString = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// The demo passwords are public, so these accounts must never reach a hosted database.
if (!/^mongodb:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//.test(config.mongoUri)) {
  console.error('Demo accounts can only be added to a database on this computer. Nothing was changed.');
  process.exit(1);
}

async function seed() {
  const mobiles = DEMO_CUSTOMERS.map((c) => c.mobile);
  const existing = await User.find({ mobile: { $in: mobiles } });
  const real = existing.find((u) => !DEMO_CUSTOMERS.some((c) => c.mobile === u.mobile && c.email === u.email));
  if (real) throw new Error(`Mobile ${real.mobile} belongs to an account that is not a demo account. Nothing was changed.`);

  const ids = existing.map((u) => u._id);
  await Promise.all([
    Order.deleteMany({ user: { $in: ids } }),
    WalletTransaction.deleteMany({ user: { $in: ids } }),
  ]);
  await User.deleteMany({ _id: { $in: ids } });

  const password = await bcrypt.hash(DEMO_PASSWORD, 10);
  const services = await Service.find().sort({ price: 1 });
  const users = await User.insertMany(DEMO_CUSTOMERS.map(({ topUp, orders, ...c }) => ({ ...c, password })));
  const start = Date.now() - 30 * DAY;
  const transactions = [];
  const balances = DEMO_CUSTOMERS.map((c) => c.topUp);

  DEMO_CUSTOMERS.forEach((c, i) => {
    if (c.topUp) transactions.push({ user: users[i]._id, amount: c.topUp, note: 'Demo money added', createdAt: new Date(start) });
  });

  // Alternate between customers, oldest first, so order numbers follow the dates.
  const queue = [];
  for (let n = 0; n < Math.max(...DEMO_CUSTOMERS.map((c) => c.orders)); n += 1) {
    DEMO_CUSTOMERS.forEach((c, i) => { if (n < c.orders) queue.push({ customer: i, n }); });
  }
  for (const [index, { customer, n }] of queue.entries()) {
    const service = services[index % services.length];
    const quantity = 1 + (index * 3) % 7;
    const express = index % 4 === 1;
    const subtotal = roundMoney(service.price * quantity);
    const discount = n === 0 ? roundMoney(subtotal * FIRST_ORDER_DISCOUNT) : 0;
    const deliveryCharge = express ? EXPRESS_CHARGE : 0;
    const totalAmount = roundMoney(subtotal - discount + deliveryCharge);
    const createdAt = new Date(start + ((index + 1) * 29 * DAY) / queue.length);
    // The newest orders cover every status; older ones are delivered.
    const fromEnd = queue.length - 1 - index;
    const status = ORDER_STATUSES[Math.min(Math.floor(fromEnd / 2), ORDER_STATUSES.length - 1)];
    let paymentMethod = PAYMENT_METHODS[index % PAYMENT_METHODS.length];
    if (paymentMethod === 'Wallet' && balances[customer] < totalAmount) paymentMethod = 'UPI';

    const order = await Order.create({
      orderNumber: await nextOrderNumber(), requestId: `demo-order-${index}`, user: users[customer]._id,
      service: service._id, serviceName: service.name, price: service.price, quantity, discount, deliveryCharge,
      totalAmount, status, pickupDate: dateString(new Date(createdAt.getTime() + DAY)),
      pickupTime: PICKUP_SLOTS[index % PICKUP_SLOTS.length],
      deliveryPreference: express ? 'Express Delivery' : 'Standard Delivery', paymentMethod, createdAt,
    });
    if (paymentMethod === 'Wallet') {
      balances[customer] = roundMoney(balances[customer] - totalAmount);
      transactions.push({ user: users[customer]._id, amount: -totalAmount, note: `Payment for order #${order.orderNumber}`, createdAt });
    }
  }
  await WalletTransaction.insertMany(transactions);
  await Promise.all(users.map((u, i) => User.updateOne({ _id: u._id }, { wallet: balances[i] })));

  const owner = await Owner.findOne();
  if (!owner) await Owner.create({ ...DEMO_OWNER, password });
  console.log(`Added ${users.length} demo customers and ${queue.length} orders.`);
  console.log(!owner ? 'Added the demo owner.' : owner.mobile === DEMO_OWNER.mobile
    ? 'The demo owner already exists and was kept.'
    : 'You already have your own owner account, so the demo owner was not added.');
  console.log('The logins are in TEST_LOGINS.md.');
}

if (config.isProduction) {
  console.error('Demo data must not be added in production.');
  process.exit(1);
}
try {
  await connectDatabase(config.mongoUri);
  await seed();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
