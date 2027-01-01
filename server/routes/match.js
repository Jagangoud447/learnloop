
const express = require('express');
const router = express.Router();

const User = require('../models/User');
const auth = require('../middleware/auth');

// GET all matching users
router.get('/', auth, async (req, res) => {
    try {
        // 1. Find the logged-in user
        const currentUser = await User.findById(req.userId);

        if (!currentUser) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        // 2. Find users who can teach the skills
        // that the current user wants to learn
        const potentialMatches = await User.find({
            _id: { $ne: currentUser._id },
            skillsToTeach: { $in: currentUser.skillsToLearn }
        }).select('-password');

        // 3. Calculate matching details
        const matches = potentialMatches.map(user => {

            const canTeachYou = user.skillsToTeach.filter(skill =>
                currentUser.skillsToLearn.includes(skill)
            );

            const wantsFromYou = user.skillsToLearn.filter(skill =>
                currentUser.skillsToTeach.includes(skill)
            );

            return {
                user,
                canTeachYou,
                wantsFromYou,
                mutual: wantsFromYou.length > 0
            };
        });

        // 4. Show mutual matches first
        matches.sort((a, b) => Number(b.mutual) - Number(a.mutual));

        res.status(200).json({
            totalMatches: matches.length,
            matches
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error finding matches',
            error: error.message
        });
    }
});

module.exports = router;
