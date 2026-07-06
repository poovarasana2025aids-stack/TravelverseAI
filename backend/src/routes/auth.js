const router = require('express').Router();
const jwt = require('jsonwebtoken');
const auth = require('../middleware/auth');

function isMongoConnected() {
  try {
    const mongoose = require('mongoose');
    return mongoose.connection.readyState === 1;
  } catch { return false; }
}

const sign = (user) =>
  jwt.sign({ id: user._id || user.id, email: user.email }, process.env.JWT_SECRET || 'touriq_demo_secret', {
    expiresIn: '7d',
  });

router.post('/signup', async (req, res) => {
  if (!isMongoConnected())
    return res.status(503).json({ message: 'Auth requires MongoDB. Running in demo mode — auth is disabled.' });
  try {
    const User = require('../models/User');
    const { name, email, password } = req.body;
    if (await User.findOne({ email }))
      return res.status(400).json({ message: 'Email already exists' });
    const user = await User.create({ name, email, password });
    res.status(201).json({ token: sign(user), user: { id: user._id, name, email } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/login', async (req, res) => {
  if (!isMongoConnected())
    return res.status(503).json({ message: 'Auth requires MongoDB. Running in demo mode — auth is disabled.' });
  try {
    const User = require('../models/User');
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ message: 'Invalid credentials' });
    res.json({ token: sign(user), user: { id: user._id, name: user.name, email } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/me', auth, async (req, res) => {
  if (!isMongoConnected()) return res.status(503).json({ message: 'Auth requires MongoDB.' });
  const User = require('../models/User');
  const user = await User.findById(req.user.id).select('-password');
  res.json(user);
});

router.post('/favorites', auth, async (req, res) => {
  if (!isMongoConnected()) return res.status(503).json({ message: 'Auth requires MongoDB.' });
  const User = require('../models/User');
  const { destination } = req.body;
  const user = await User.findById(req.user.id);
  if (!user.favorites.includes(destination)) user.favorites.push(destination);
  await user.save();
  res.json({ favorites: user.favorites });
});

router.delete('/favorites/:destination', auth, async (req, res) => {
  if (!isMongoConnected()) return res.status(503).json({ message: 'Auth requires MongoDB.' });
  const User = require('../models/User');
  const user = await User.findById(req.user.id);
  user.favorites = user.favorites.filter((f) => f !== req.params.destination);
  await user.save();
  res.json({ favorites: user.favorites });
});

module.exports = router;
