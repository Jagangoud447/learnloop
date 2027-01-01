
const express = require('express');
const auth = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

// Search mentors by skill
router.get('/search', auth, async (req, res) => {
  try {
    const skill = req.query.skill?.trim();

    if (!skill) {
      return res.status(400).json({
        message: 'Please enter a skill or course to search'
      });
    }

    const mentors = await User.find({
      _id: { $ne: req.userId },
      availableAsMentor: true,
      skillsToTeach: {
        $regex: skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
        $options: 'i'
      }
    })
      .select('name skillsToTeach verifiedSkills')
      .limit(30);

    res.json({
      count: mentors.length,
      mentors
    });
  } catch (error) {
    console.error('Mentor search error:', error);

    res.status(500).json({
      message: 'Could not search mentors'
    });
  }
});

module.exports = router;
    