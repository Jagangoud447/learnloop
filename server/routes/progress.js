
const express = require('express');

const auth = require('../middleware/auth');
const Connection = require('../models/Connection');
const QuizAttempt = require('../models/QuizAttempt');

const router = express.Router();

// GET USER PROGRESS
router.get('/', auth, async (req, res) => {
  try {
    const userId = req.userId;
    const now = new Date();

    // Get accepted connections involving the logged-in user
    const connections = await Connection.find({
      status: 'accepted',
      $or: [
        { sender: userId },
        { receiver: userId }
      ]
    });

    const acceptedConnections = connections.length;

    // Count upcoming sessions
    const upcomingSessions = connections.filter(
      connection =>
        connection.sessionTime &&
        new Date(connection.sessionTime) > now
    ).length;

    // Count past sessions
    const pastSessions = connections.filter(
      connection =>
        connection.sessionTime &&
        new Date(connection.sessionTime) <= now
    ).length;

    // Get completed quiz attempts
    const quizzes = await QuizAttempt.find({
      user: userId,
      status: 'completed'
    })
      .select('skill score passed createdAt')
      .sort({ createdAt: -1 });

    const totalQuizzes = quizzes.length;

    // Calculate average quiz percentage
    const totalPercentage = quizzes.reduce(
      (sum, quiz) => sum + (quiz.score / 10) * 100,
      0
    );

    const averageScore = totalQuizzes
      ? Math.round(totalPercentage / totalQuizzes)
      : 0;

    // Format individual quiz results
    const quizResults = quizzes.map(quiz => ({
      skill: quiz.skill,
      score: quiz.score,
      totalQuestions: 10,
      percentage: Math.round((quiz.score / 10) * 100),
      passed: quiz.passed,
      createdAt: quiz.createdAt
    }));

    return res.json({
      stats: {
        acceptedConnections,
        upcomingSessions,
        pastSessions,
        totalQuizzes,
        averageScore
      },
      quizzes: quizResults
    });

  } catch (error) {
    console.error('Progress API error:', error);

    return res.status(500).json({
      message: 'Unable to load progress.'
    });
  }
});

module.exports = router;
