// Runs against a separate throwaway database, never the real one.
process.env.JWT_SECRET = 'test-only-secret';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/laundry_mate_test';

import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import mongoose from 'mongoose';

const { app } = await import('../src/app.js');
const { connectDatabase } = await import('../src/db.js');
const { today } = await import('../src/utils.js');

let server;
let base;

function client() {
  const jar = new Map();
  return async (method, path, body) => {
    const res = await fetch(base + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Cookie: [...jar].map(([k, v]) => `${k}=${v}`).join('; '),
      },
      body: body && JSON.stringify(body),
    });
    for (const line of res.headers.getSetCookie()) {
      const [pair] = line.split(';');
      jar.set(pair.slice(0, pair.indexOf('=')), pair.slice(pair.indexOf('=') + 1));
    }
    const content = await res.text();
    return { status: res.status, ...(content && JSON.parse(content)) };
  };
}

before(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  await connectDatabase(process.env.MONGODB_URI);
  await new Promise((resolve) => { server = app.listen(0, resolve); });
  base = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  server.close();
});

const customer = client();
const other = client();
const owner = client();
const account = { name: 'Test User', mobile: '9000000001', email: '', password: 'secret1' };
let service;
const booking = (extra) => ({
  serviceId: service._id, quantity: 2, deliveryPreference: 'Standard Delivery', pickupDate: today(),
  pickupTime: '09:00 AM - 11:00 AM', paymentMethod: 'UPI', requestId: crypto.randomUUID(), ...extra,
});

test('signup validates input and rejects duplicates', async () => {
  assert.equal((await customer('POST', '/auth/signup', { ...account, mobile: '123' })).status, 400);
  const created = await customer('POST', '/auth/signup', account);
  assert.equal(created.status, 201);
  assert.equal(created.user.password, undefined);
  assert.equal((await client()('POST', '/auth/signup', account)).status, 409);
});

test('login rejects wrong passwords and query objects', async () => {
  const guest = client();
  assert.equal((await guest('POST', '/auth/login', { ...account, password: 'nope' })).status, 401);
  assert.equal((await guest('POST', '/auth/login', { mobile: { $ne: '' }, password: 'secret1' })).status, 401);
  assert.equal((await guest('POST', '/auth/login', account)).status, 200);
  assert.equal((await client()('GET', '/orders')).status, 401);
});

test('first order gets 20% off, later ones do not', async () => {
  service = (await customer('GET', '/services')).services[0];
  const first = await customer('POST', '/orders', booking({ totalAmount: 1 }));
  assert.equal(first.status, 201);
  assert.equal(first.order.totalAmount, 80);
  const second = await customer('POST', '/orders', booking({ deliveryPreference: 'Express Delivery' }));
  assert.equal(second.order.totalAmount, 150);
});

test('invalid bookings are rejected', async () => {
  for (const bad of [{ pickupDate: '2020-01-01' }, { pickupDate: '2099-02-31' }, { quantity: 0 }, { quantity: 1.5 }, { pickupTime: 'x' }, { paymentMethod: 'x' }]) {
    assert.equal((await customer('POST', '/orders', booking(bad))).status, 400, JSON.stringify(bad));
  }
});

test('wallet cannot be overdrawn, even by simultaneous orders', async () => {
  assert.equal((await customer('POST', '/orders', booking({ paymentMethod: 'Wallet' }))).status, 400);
  assert.equal((await customer('POST', '/wallet/add', { amount: -5 })).status, 400);
  await customer('POST', '/wallet/add', { amount: 250 });
  const results = await Promise.all([1, 2, 3, 4].map(() => customer('POST', '/orders', booking({ paymentMethod: 'Wallet' }))));
  assert.equal(results.filter((r) => r.status === 201).length, 2);
  const wallet = await customer('GET', '/wallet');
  assert.equal(wallet.balance, 50);
  assert.equal(wallet.transactions.length, 3);
});

test('repeating a checkout request charges and orders once', async () => {
  await customer('POST', '/wallet/add', { amount: 450 });
  const body = booking({ paymentMethod: 'Wallet' });
  const results = await Promise.all([1, 2, 3].map(() => customer('POST', '/orders', body)));
  assert.equal(new Set(results.map((r) => r.order._id)).size, 1);
  assert.equal((await customer('GET', '/wallet')).balance, 400);
});

test('customers cannot see each other’s orders or owner data', async () => {
  await other('POST', '/auth/signup', { ...account, mobile: '9000000002' });
  assert.equal((await other('GET', '/orders/1')).status, 404);
  assert.equal((await other('GET', '/owner/orders')).status, 401);
});

test('only one owner can be set up, and can update orders', async () => {
  const details = { ownerName: 'Owner', laundryName: 'Shop', mobile: '9111111111', password: 'secret1' };
  assert.equal((await owner('GET', '/auth/me')).needsSetup, true);
  assert.equal((await owner('POST', '/owner/setup', details)).status, 201);
  assert.equal((await client()('POST', '/owner/setup', details)).status, 409);
  const { orders } = await owner('GET', '/owner/orders?search=1');
  assert.equal(orders.length, 1);
  assert.equal((await owner('GET', '/owner/stats')).pickupsDue, 5);
  assert.equal((await owner('GET', '/owner/orders?due=1')).total, 5);
  assert.equal((await owner('GET', `/owner/orders/${orders[0]._id}`)).order.user.mobile, account.mobile);
  assert.equal((await customer('GET', `/owner/orders/${orders[0]._id}`)).status, 401);
  assert.equal((await owner('PATCH', `/owner/orders/${orders[0]._id}/status`, { status: 'Lost' })).status, 400);
  assert.equal((await owner('PATCH', `/owner/orders/${orders[0]._id}/status`, { status: 'Washing' })).status, 200);
  assert.equal((await customer('GET', '/orders/1')).order.status, 'Washing');
  const stats = await owner('GET', '/owner/stats');
  assert.equal(stats.totalOrders, 5);
  assert.equal(stats.totalRevenue, 530);
  assert.equal(stats.byStatus.Washing, 1);
});

test('one login opens the right portal and replaces the previous session', async () => {
  const browser = client();
  const asOwner = await browser('POST', '/auth/login', { mobile: '9111111111', password: 'secret1' });
  assert.equal(asOwner.owner.laundryName, 'Shop');
  assert.equal(asOwner.user, undefined);
  assert.equal((await browser('GET', '/owner/stats')).status, 200);
  assert.equal((await browser('GET', '/orders')).status, 401);

  const asCustomer = await browser('POST', '/auth/login', account);
  assert.equal(asCustomer.user.mobile, account.mobile);
  assert.equal(asCustomer.owner, undefined);
  assert.equal((await browser('GET', '/owner/stats')).status, 401);

  await browser('POST', '/auth/logout');
  const me = await browser('GET', '/auth/me');
  assert.deepEqual([me.user, me.owner, me.needsSetup], [null, null, false]);
  assert.equal((await browser('POST', '/auth/login', { mobile: '9111111111', password: 'nope' })).status, 401);
});

test('customers cannot take the owner’s mobile number', async () => {
  const mobile = '9111111111';
  assert.equal((await client()('POST', '/auth/signup', { ...account, mobile })).status, 409);
  const profile = { name: 'A', mobile, email: 'a@b.co', address: 'Nagpur' };
  assert.equal((await customer('PUT', '/profile', profile)).status, 409);
});

test('changing the password signs out other sessions', async () => {
  const phone = client();
  await phone('POST', '/auth/login', account);
  assert.equal((await customer('PUT', '/profile/password', { currentPassword: 'bad', newPassword: 'secret2' })).status, 400);
  assert.equal((await customer('PUT', '/profile/password', { currentPassword: 'secret1', newPassword: 'secret2' })).status, 200);
  assert.equal((await customer('GET', '/orders')).status, 200);
  assert.equal((await phone('GET', '/orders')).status, 401);
});

test('profile, chatbot and contact', async () => {
  const profile = { name: 'New', mobile: '9000000002', email: 'a@b.co', address: 'Nagpur' };
  assert.equal((await customer('PUT', '/profile', profile)).status, 409);
  assert.equal((await customer('PUT', '/profile', { ...profile, mobile: '9000000001' })).user.name, 'New');
  assert.match((await customer('POST', '/chatbot', { message: 'What is the PRICE?' })).reply, /50/);
  assert.equal((await customer('POST', '/contact', { name: 'A', email: 'a@b.co', subject: 's', message: 'm' })).status, 201);
});

test('deleting an account needs the password and removes its orders', async () => {
  assert.equal((await customer('DELETE', '/profile', { password: 'bad' })).status, 400);
  assert.equal((await customer('DELETE', '/profile', { password: 'secret2' })).status, 204);
  assert.equal((await customer('GET', '/auth/me')).user, null);
  assert.equal((await owner('GET', '/owner/stats')).totalOrders, 0);
});
