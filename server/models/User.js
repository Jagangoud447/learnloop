
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: true
    },

    skillsToTeach: [String],

    skillsToLearn: [String],

    // Skills verified by passing the AI quiz
    verifiedSkills: {
      type: [String],
      default: []
    },

    // Whether this user wants to appear in mentor search
    availableAsMentor: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
