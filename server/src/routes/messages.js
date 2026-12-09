import { Router } from 'express';
import Message from '../models/Message.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

// Adopter: own thread. Admin: all messages (client groups them by adopter).
router.get('/', async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { user: req.user.email };
  res.json(await Message.find(filter).sort({ createdAt: 1 }));
});

router.post('/', async (req, res) => {
  const text = (req.body.text || '').trim();
  if (!text) return res.status(400).json({ message: 'Message is empty.' });
  let thread;
  if (req.user.role === 'admin') {
    thread = (req.body.user || '').toLowerCase();
    if (!thread) return res.status(400).json({ message: 'Pick a conversation first.' });
  } else {
    thread = req.user.email;
  }
  const msg = await Message.create({ user: thread, from: req.user.role, text });
  res.status(201).json(msg);
});

export default router;
