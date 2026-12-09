import 'dotenv/config';
import express from 'express';
import 'express-async-errors';
import cors from 'cors';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
import petRoutes from './routes/pets.js';
import applicationRoutes from './routes/applications.js';
import messageRoutes from './routes/messages.js';
import { seedIfEmpty } from './seed.js';

const { MONGO_URI, SESSION_SECRET, PORT = 5000, CLIENT_ORIGIN = 'http://localhost:5173' } = process.env;
if (!MONGO_URI || !SESSION_SECRET) {
  console.error('Missing MONGO_URI or SESSION_SECRET. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

const app = express();
app.use(cors({ origin: CLIENT_ORIGIN.split(','), credentials: true }));
app.use(express.json());
app.use(session({
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: MONGO_URI }),   // sessions survive server restarts
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 7 * 24 * 60 * 60 * 1000 }
}));
app.get('/', (_req, res) => res.send('PawHome API is running'));
app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/pets', petRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/messages', messageRoutes);

// express-async-errors routes rejected promises from handlers here
app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid id.' });
  res.status(500).json({ message: 'Something went wrong on the server.' });
});

await mongoose.connect(MONGO_URI);
console.log('MongoDB connected');
await seedIfEmpty();
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
