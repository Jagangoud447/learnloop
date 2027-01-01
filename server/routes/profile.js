
const express = require('express');
const auth = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

// Clean skill lists
const clean = (list) =>
  Array.isArray(list) && list.every((s) => typeof s === 'string')
    ? [...new Set(list.map((s) => s.trim().toLowerCase()).filter(Boolean))]
    : null;

// Get current profile
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch {
    res.status(500).json({ message: 'Could not load profile' });
  }
});

// Update profile skills
router.put('/me', auth, async (req, res) => {
  const skillsToTeach = clean(req.body?.skillsToTeach);
  const skillsToLearn = clean(req.body?.skillsToLearn);

  if (!skillsToTeach || !skillsToLearn) {
    return res.status(400).json({
      message: 'Skills must be lists of text'
    });
  }

  try {
    const user = await User.findByIdAndUpdate(
      req.userId,
      { skillsToTeach, skillsToLearn },
      { returnDocument: 'after', runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch {
    res.status(500).json({ message: 'Could not save profile' });
  }
});

// Enable or disable mentor availability
router.put('/mentor-availability', auth, async (req, res) => {
  try {
    const { availableAsMentor } = req.body;

    if (typeof availableAsMentor !== 'boolean') {
      return res.status(400).json({
        message: 'availableAsMentor must be true or false'
      });
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { availableAsMentor },
      { returnDocument: 'after', runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    res.json({
      message: availableAsMentor
        ? 'You are now available as a mentor'
        : 'Mentor availability disabled',
      availableAsMentor: user.availableAsMentor
    });
  } catch {
    res.status(500).json({
      message: 'Could not update mentor availability'
    });
  }
});

module.exports = router;
