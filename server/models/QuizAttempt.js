
const mongoose = require('mongoose');

const quizAttemptSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    skill: {
      type: String,
      required: true,
      trim: true
    },

    questions: [
      {
        questionId: {
          type: String,
          required: true
        },

        question: {
          type: String,
          required: true
        },

        options: [
          {
            key: {
              type: String,
              required: true
            },
            text: {
              type: String,
              required: true
            }
          }
        ],

        // Correct answer stays in the database.
        correctAnswer: {
          type: String,
          required: true
        },

        // Used to detect repeated questions in retakes.
        fingerprint: {
          type: String,
          required: true
        }
      }
    ],

    answers: [
      {
        questionId: {
          type: String,
          required: true
        },
        selectedOption: {
          type: String,
          required: true
        }
      }
    ],

    score: {
      type: Number,
      default: 0
    },

    passed: {
      type: Boolean,
      default: false
    },

    status: {
      type: String,
      enum: ['in_progress', 'completed'],
      default: 'in_progress'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('QuizAttempt', quizAttemptSchema);
