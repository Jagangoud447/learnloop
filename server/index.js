
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const http = require('http');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

const { Server } = require('socket.io');

const connectDB = require('./config/db');
const Connection = require('./models/Connection');
const Message = require('./models/Message');

const app = express();

app.use(cors());
app.use(express.json());

// API routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/profile', require('./routes/profile'));
app.use('/api/mentors', require('./routes/mentors'));
app.use('/api/matches', require('./routes/match'));
app.use('/api/connections', require('./routes/connection'));
app.use('/api/chat', require('./routes/chat'));
app.use('/api/quiz', require('./routes/quiz'));
app.use('/api/progress', require('./routes/progress'));

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.IO
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

// Socket.IO authentication
io.use((socket, next) => {
  const token = socket.handshake.auth.token;

  if (!token) {
    return next(new Error('Authentication required'));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = decoded.id;
    next();
  } catch (error) {
    next(new Error('Invalid or expired token'));
  }
});

// Socket.IO connection
io.on('connection', (socket) => {
  console.log('A user connected:', socket.userId);

  // Join private chat room
  socket.on('join_chat', async ({ connectionId } = {}) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(connectionId)) {
        return socket.emit('chat_error', 'Invalid connection ID');
      }

      const connection = await Connection.findById(connectionId);

      if (!connection || connection.status !== 'accepted') {
        return socket.emit('chat_error', 'Accepted connection required');
      }

      const isMember =
        connection.sender.toString() === socket.userId ||
        connection.receiver.toString() === socket.userId;

      if (!isMember) {
        return socket.emit('chat_error', 'Access denied');
      }

      socket.join(`chat:${connectionId}`);

      socket.emit('chat_joined', { connectionId });

      console.log('User joined chat:', connectionId);
    } catch (error) {
      console.error('Join chat failed:', error.message);
      socket.emit('chat_error', 'Unable to join chat');
    }
  });

  // Send message
  socket.on('send_message', async ({ connectionId, text } = {}) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(connectionId)) {
        return socket.emit('chat_error', 'Invalid connection ID');
      }

      if (typeof text !== 'string' || !text.trim()) {
        return socket.emit('chat_error', 'Message cannot be empty');
      }

      if (text.trim().length > 2000) {
        return socket.emit('chat_error', 'Message is too long');
      }

      const connection = await Connection.findById(connectionId);

      if (!connection || connection.status !== 'accepted') {
        return socket.emit('chat_error', 'Accepted connection required');
      }

      const isMember =
        connection.sender.toString() === socket.userId ||
        connection.receiver.toString() === socket.userId;

      if (!isMember) {
        return socket.emit('chat_error', 'Access denied');
      }

      const receiverId =
        connection.sender.toString() === socket.userId
          ? connection.receiver
          : connection.sender;

      const message = await Message.create({
        connection: connectionId,
        sender: socket.userId,
        receiver: receiverId,
        text: text.trim(),
      });

      const savedMessage = await Message.findById(message._id)
        .populate('sender', 'name')
        .populate('receiver', 'name');

      io.to(`chat:${connectionId}`).emit('new_message', savedMessage);

    } catch (error) {
      console.error('Message sending failed:', error.message);
      socket.emit('chat_error', 'Unable to send message');
    }
  });

  // Disconnect
  socket.on('disconnect', () => {
    console.log('A user disconnected:', socket.userId);
  });
});

// Start server
const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`Server running on ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Database connection failed:', err.message);
    process.exit(1);
  });
