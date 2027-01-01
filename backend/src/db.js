import mongoose from 'mongoose';
import { ChatbotQuestion, Service } from './models/index.js';

const SERVICES = [
  { name: 'Wash & Fold', price: 50, description: 'Washing and folding' },
  { name: 'Wash & Iron', price: 80, description: 'Washing and ironing' },
  { name: 'Dry Cleaning', price: 150, description: 'Care for delicate clothes' },
];

const CHATBOT = [
  { keywords: ['service', 'services'], answer: 'Wash & Fold, Wash & Iron and Dry Cleaning.' },
  { keywords: ['price', 'cost', 'rate'], answer: 'Prices start at ₹50 per kg.' },
  { keywords: ['order', 'track', 'status'], answer: 'Open My Orders and choose an order to track it.' },
  { keywords: ['pickup', 'delivery'], answer: 'Choose pickup date and time while booking.' },
  { keywords: ['payment', 'pay', 'upi'], answer: 'We accept Cash, UPI, Card and Wallet.' },
];

export async function connectDatabase(uri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  await Promise.all(Object.values(mongoose.models).map((m) => m.init())); // wait for unique indexes
  if (!(await Service.exists({}))) await Service.insertMany(SERVICES);
  if (!(await ChatbotQuestion.exists({}))) await ChatbotQuestion.insertMany(CHATBOT);
}
