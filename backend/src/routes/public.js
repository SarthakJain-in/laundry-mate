import { Router } from 'express';
import mongoose from 'mongoose';
import { contactLimiter } from '../middleware/rateLimit.js';
import { ChatbotQuestion, ContactMessage, Service } from '../models/index.js';
import { assert, isEmail, text } from '../utils.js';

const router = Router();

router.get('/health', (_req, res) => res.json({ status: 'ok' }));

router.get('/services', async (_req, res) => {
  res.json({ services: await Service.find().sort({ price: 1 }) });
});

router.get('/services/:id', async (req, res) => {
  const service = mongoose.isValidObjectId(req.params.id) && (await Service.findById(req.params.id));
  assert(service, 'Service not found.', 404);
  res.json({ service });
});

const FALLBACK = "Sorry! I couldn't understand your question. Please ask about our laundry services, prices, pickup, delivery, payment or orders.";

router.post('/chatbot', async (req, res) => {
  const message = text(req.body.message).toLowerCase();
  assert(message && message.length <= 500, 'Please type a message (up to 500 characters).');
  const questions = await ChatbotQuestion.find().sort({ _id: 1 });
  const match = questions.find((q) => q.keywords.some((word) => message.includes(word)));
  res.json({ reply: match?.answer ?? FALLBACK });
});

router.post('/contact', contactLimiter, async (req, res) => {
  const [name, email, subject, message] = ['name', 'email', 'subject', 'message'].map((k) => text(req.body[k]));
  assert(name && name.length <= 100, 'Please enter your name.');
  assert(isEmail(email), 'Please enter a valid email address.');
  assert(subject && subject.length <= 200, 'Please enter a subject (up to 200 characters).');
  assert(message && message.length <= 2000, 'Please enter a message (up to 2000 characters).');
  await ContactMessage.create({ name, email, subject, message });
  res.status(201).json({ message: 'Thank you! Your message has been received.' });
});

export default router;
