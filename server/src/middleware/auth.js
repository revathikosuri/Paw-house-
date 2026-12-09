import User from '../models/User.js';

// Login state lives in a server-side session (cookie holds only a session id).
export async function requireAuth(req, res, next) {
  const id = req.session?.userId;
  if (!id) return res.status(401).json({ message: 'Please log in.' });
  const user = await User.findById(id).select('-password');
  if (!user) {
    req.session.destroy(() => {});
    return res.status(401).json({ message: 'Account no longer exists.' });
  }
  req.user = user;
  next();
}

export const requireRole = role => (req, res, next) =>
  req.user?.role === role ? next() : res.status(403).json({ message: 'Not allowed.' });
