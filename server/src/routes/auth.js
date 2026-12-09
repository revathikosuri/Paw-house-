import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const publicUser = u => ({ id: u._id, name: u.name, email: u.email, role: u.role });

router.post('/signup', async (req, res) => {
  const { name = '', email = '', password = '' } = req.body;
  if (!name.trim() || !email.trim()) return res.status(400).json({ message: 'Name and email are required.' });
  if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters.' });
  const exists = await User.findOne({ email: email.trim().toLowerCase() });
  if (exists) return res.status(409).json({ message: 'This email is already registered. Please log in.' });
  // role is always "user" here; admins are created only by the seed script
  const user = await User.create({
    name: name.trim(),
    email,
    password: await bcrypt.hash(password, 10),
    role: 'user'
  });
  req.session.userId = user._id.toString();
  res.status(201).json({ user: publicUser(user) });
});

router.post('/login', async (req, res) => {
  const { email = '', password = '' } = req.body;
  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(password, user.password)))
    return res.status(401).json({ message: 'Wrong email or password.' });
  req.session.userId = user._id.toString();
  res.json({ user: publicUser(user) });
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.json({ ok: true });
  });
});

router.get('/me', requireAuth, (req, res) => res.json({ user: publicUser(req.user) }));

export default router;
