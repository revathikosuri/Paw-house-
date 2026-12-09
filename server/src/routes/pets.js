import { Router } from 'express';
import Pet from '../models/Pet.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
const escapeRegex = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Public: browse + filter
router.get('/', async (req, res) => {
  const { q = '', type = 'All' } = req.query;
  const filter = {};
  if (type !== 'All') filter.type = type;
  if (q.trim()) {
    const rx = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [{ name: rx }, { breed: rx }];
  }
  res.json(await Pet.find(filter).sort({ createdAt: 1 }));
});

router.get('/:id', async (req, res) => {
  const pet = await Pet.findById(req.params.id);
  if (!pet) return res.status(404).json({ message: 'Pet not found.' });
  res.json(pet);
});

// Admin only
router.post('/', requireAuth, requireRole('admin'), async (req, res) => {
  const { name, type, breed, age, health, desc, img, shelter } = req.body;
  const pet = await Pet.create({ name, type, breed, age, health, desc, shelter, img: img || '🐾' });
  res.status(201).json(pet);
});

router.patch('/:id/status', requireAuth, requireRole('admin'), async (req, res) => {
  const pet = await Pet.findById(req.params.id);
  if (!pet) return res.status(404).json({ message: 'Pet not found.' });
  pet.status = pet.status === 'Available' ? 'Adopted' : 'Available';
  await pet.save();
  res.json(pet);
});

router.delete('/:id', requireAuth, requireRole('admin'), async (req, res) => {
  await Pet.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

export default router;
