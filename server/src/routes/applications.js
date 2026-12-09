import { Router } from 'express';
import Application from '../models/Application.js';
import Pet from '../models/Pet.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

// Adopter: my applications / Admin: all applications
router.get('/', async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { applicant: req.user._id };
  res.json(await Application.find(filter).sort({ createdAt: -1 }));
});

// Adopter: apply for a pet
router.post('/', requireRole('user'), async (req, res) => {
  const { petId, home, exp, reason } = req.body;
  const pet = await Pet.findById(petId).catch(() => null);
  if (!pet || pet.status !== 'Available')
    return res.status(400).json({ message: 'This pet is not available for adoption.' });
  const dup = await Application.findOne({ pet: pet._id, applicant: req.user._id, status: 'Pending' });
  if (dup) return res.status(409).json({ message: 'You already applied for this pet.' });
  const app = await Application.create({
    pet: pet._id,
    petName: pet.name,
    applicant: req.user._id,
    name: req.user.name,
    email: req.user.email,
    home,
    exp,
    reason
  });
  res.status(201).json(app);
});

// Admin: set background check result
router.patch('/:id/background', requireRole('admin'), async (req, res) => {
  const { bg } = req.body;
  if (!['Not started', 'Passed', 'Failed'].includes(bg)) return res.status(400).json({ message: 'Invalid value.' });
  const app = await Application.findByIdAndUpdate(req.params.id, { bg }, { new: true });
  if (!app) return res.status(404).json({ message: 'Application not found.' });
  res.json(app);
});

// Admin: approve / reject
router.patch('/:id/decision', requireRole('admin'), async (req, res) => {
  const { status } = req.body;
  if (!['Approved', 'Rejected'].includes(status)) return res.status(400).json({ message: 'Invalid decision.' });
  const app = await Application.findById(req.params.id);
  if (!app) return res.status(404).json({ message: 'Application not found.' });
  if (status === 'Approved' && app.bg !== 'Passed')
    return res.status(400).json({ message: 'Complete the background check (Passed) before approving.' });
  app.status = status;
  await app.save();
  if (status === 'Approved') await Pet.findByIdAndUpdate(app.pet, { status: 'Adopted' });
  res.json(app);
});

export default router;
