const express = require('express');
const mongoose = require('mongoose');
const Message = require('../models/Message');
const Connection = require('../models/Connection');
const auth = require('../middleware/auth');

const router = express.Router();

// Get messages for an accepted connection
router.get('/:connectionId', auth, async (req, res) => {
  try {
    const { connectionId } = req.params;
    const userId = req.userId;

    if (!mongoose.Types.ObjectId.isValid(connectionId)) {
      return res.status(400).json({ message: 'Invalid connection ID' });
    }

    const connection = await Connection.findById(connectionId);

    if (!connection || connection.status !== 'accepted') {
      return res.status(403).json({ message: 'Accepted connection required' });
    }

    const isMember =
      connection.sender.toString() === userId ||
      connection.receiver.toString() === userId;

    if (!isMember) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const messages = await Message.find({ connection: connectionId })
      .sort({ createdAt: 1 })
      .populate('sender', 'name')
      .populate('receiver', 'name');

    res.json({ messages });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;