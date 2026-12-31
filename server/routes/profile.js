const express = require('express');
const auth = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

// accepts only a list of text; trims, lowercases, removes blanks and repeats
const clean = (list) =>
  Array.isArray(list) && list.every((s) => typeof s === 'string')
    ? [...new Set(list.map((s) => s.trim().toLowerCase()).filter(Boolean))]
    : null;

router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch {
    res.status(500).json({ message: 'Could not load profile' });
  }
});

router.put('/me', auth, async (req, res) => {
  const skillsToTeach = clean(req.body?.skillsToTeach);
  const skillsToLearn = clean(req.body?.skillsToLearn);
  if (!skillsToTeach || !skillsToLearn)
    return res.status(400).json({ message: 'Skills must be lists of text' });

  try {
    const user = await User.findByIdAndUpdate(
      req.userId,
      { skillsToTeach, skillsToLearn },
      { returnDocument: 'after' }
    ).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch {
    res.status(500).json({ message: 'Could not save profile' });
  }
});

module.exports = router;