
const express = require('express');
const router = express.Router();
console.log("Connection routes loaded");
const Connection = require('../models/Connection');
const User = require('../models/User');
const auth = require('../middleware/auth');

// 1. Send a connection request
router.post('/request', auth, async (req, res) => {
    try {
        const { receiverId } = req.body;

        if (!receiverId) {
            return res.status(400).json({
                message: 'Receiver ID is required'
            });
        }

        if (!require('mongoose').isValidObjectId(receiverId)) {
            return res.status(400).json({
                message: 'Invalid receiver ID'
            });
        }

        if (receiverId === req.userId) {
            return res.status(400).json({
                message: 'You cannot connect with yourself'
            });
        }

        const receiver = await User.findById(receiverId);

        if (!receiver) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        const existing = await Connection.findOne({
            $or: [
                { sender: req.userId, receiver: receiverId },
                { sender: receiverId, receiver: req.userId }
            ]
        });

        if (existing) {
            return res.status(409).json({
                message: 'Connection request already exists'
            });
        }

        const connection = await Connection.create({
            sender: req.userId,
            receiver: receiverId
        });

        res.status(201).json({
            message: 'Connection request sent',
            connection
        });

    } catch (error) {
    console.log("Connection request error:", error);

    res.status(500).json({
        message: 'Could not send request'
    });
}
});

// 2. View received pending requests
router.get('/received', auth, async (req, res) => {
    try {
        const requests = await Connection.find({
            receiver: req.userId,
            status: 'pending'
        }).populate('sender', 'name email skillsToTeach skillsToLearn');

        res.json({
            totalRequests: requests.length,
            requests
        });

    } catch (error) {
        res.status(500).json({
            message: 'Could not load requests'
        });
    }
});

// 3. Accept or reject a request
router.patch('/:id/respond', auth, async (req, res) => {
    try {
        const { status } = req.body;

        if (!['accepted', 'rejected'].includes(status)) {
            return res.status(400).json({
                message: 'Status must be accepted or rejected'
            });
        }

        const connection = await Connection.findOne({
            _id: req.params.id,
            receiver: req.userId,
            status: 'pending'
        });

        if (!connection) {
            return res.status(404).json({
                message: 'Pending request not found'
            });
        }

        connection.status = status;
        await connection.save();

        res.json({
            message: `Connection request ${status}`,
            connection
        });

    } catch (error) {
        res.status(500).json({
            message: 'Could not respond to request'
        });
    }
});

// 4. View accepted connections
router.get('/accepted', auth, async (req, res) => {
    try {
        const connections = await Connection.find({
            $or: [
                { sender: req.userId },
                { receiver: req.userId }
            ],
            status: 'accepted'
        }).populate('sender receiver', 'name email');

        res.json({
            totalConnections: connections.length,
            connections
        });

    } catch (error) {
        res.status(500).json({
            message: 'Could not load connections'
        });
    }
});

module.exports = router;
