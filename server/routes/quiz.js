
const express = require('express');
const mongoose = require('mongoose');

const auth = require('../middleware/auth');
const User = require('../models/User');
const QuizAttempt = require('../models/QuizAttempt');

const router = express.Router();

const QUESTION_COUNT = 10;
const BATCH_SIZE = 5;
const PASS_PERCENTAGE = 70;
const MAX_GENERATION_ATTEMPTS = 3;

const BATCH_PLANS = [
  { beginner: 2, intermediate: 2, advanced: 1 },
  { beginner: 1, intermediate: 2, advanced: 2 },
];

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function parseAIResponse(content) {
  if (!content || typeof content !== 'string') {
    throw new Error('AI returned an empty response.');
  }

  const cleaned = content.trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/, '');

  const parsed = JSON.parse(cleaned);

  if (!Array.isArray(parsed.questions)) {
    throw new Error('Invalid AI response format.');
  }

  return parsed.questions;
}

function validateQuestions(questions, expectedCount) {
  if (!Array.isArray(questions) || questions.length < expectedCount) {
    throw new Error(
      `AI generated only ${questions?.length || 0} questions. Expected ${expectedCount}.`
    );
  }

  const seen = new Set();

  return questions.slice(0, expectedCount).map((q, index) => {
    if (
      !q.question ||
      !q.options ||
      !['A', 'B', 'C', 'D'].every(
        key =>
          typeof q.options[key] === 'string' &&
          q.options[key].trim()
      ) ||
      !['A', 'B', 'C', 'D'].includes(q.correctAnswer)
    ) {
      throw new Error(`Question ${index + 1} has invalid data.`);
    }

    const fingerprint = normalizeText(q.question);

    if (seen.has(fingerprint)) {
      throw new Error('Duplicate questions detected.');
    }

    seen.add(fingerprint);

    return {
      question: q.question.trim(),
      options: ['A', 'B', 'C', 'D'].map(key => ({
        key,
        text: q.options[key].trim(),
      })),
      correctAnswer: q.correctAnswer,
      fingerprint,
    };
  });
}

async function generateQuestions(skill, questionsToAvoid, plan) {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error('OPENROUTER_API_KEY is missing.');
  }

  const avoidText = questionsToAvoid.length
    ? questionsToAvoid.map(q => `- ${q}`).join('\n')
    : 'None';

  const prompt = `
Generate exactly 5 multiple-choice questions about ${skill}.

Difficulty distribution:
Beginner: ${plan.beginner}
Intermediate: ${plan.intermediate}
Advanced: ${plan.advanced}

Rules:
- Exactly 5 questions.
- Four options per question: A, B, C, D.
- Exactly one correct answer.
- No explanations.
- Create fresh questions using different concepts and scenarios.
- Avoid repeating these previous questions:
${avoidText}

Return only valid JSON:

{
  "questions": [
    {
      "question": "Question text",
      "options": {
        "A": "Option A",
        "B": "Option B",
        "C": "Option C",
        "D": "Option D"
      },
      "correctAnswer": "A"
    }
  ]
}
`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60000);

  try {
    const response = await fetch(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'http://localhost:5173',
          'X-Title': 'LearnLoop',
        },
        body: JSON.stringify({
          model: 'openrouter/free',
          messages: [
            {
              role: 'system',
              content:
                'Return only valid JSON. Do not include reasoning or markdown.',
            },
            {
              role: 'user',
              content: prompt,
            },
          ],
          reasoning: { enabled: false },
          response_format: { type: 'json_object' },
          temperature: 0.5,
          max_tokens: 3000,
        }),
        signal: controller.signal,
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error?.message || 'OpenRouter request failed.'
      );
    }

    const content = data.choices?.[0]?.message?.content;

    console.log('AI model:', data.model);
    console.log('AI finish reason:', data.choices?.[0]?.finish_reason);

    return parseAIResponse(content);
  } finally {
    clearTimeout(timeout);
  }
}

async function generateCompleteQuiz(skill, previousQuestions) {
  const allQuestions = [];
  const fingerprints = new Set();

  for (let batchIndex = 0; batchIndex < BATCH_PLANS.length; batchIndex++) {
    let validBatch = null;
    let lastError = null;

    for (
      let attempt = 1;
      attempt <= MAX_GENERATION_ATTEMPTS;
      attempt++
    ) {
      try {
        console.log(
          `Generating batch ${batchIndex + 1}, attempt ${attempt}`
        );

        const avoid = [
          ...previousQuestions,
          ...allQuestions.map(q => q.question),
        ];

        const generated = await generateQuestions(
          skill,
          avoid,
          BATCH_PLANS[batchIndex]
        );

        const validated = validateQuestions(generated, BATCH_SIZE);

        if (validated.some(q => fingerprints.has(q.fingerprint))) {
          throw new Error('Duplicate questions detected across batches.');
        }

        validBatch = validated;
        break;

      } catch (error) {
        lastError = error;

        console.error(
          `Batch ${batchIndex + 1}, attempt ${attempt} failed:`,
          error.message
        );
      }
    }

    if (!validBatch) {
      throw new Error(
        `Quiz generation failed in batch ${batchIndex + 1}. Last error: ${
          lastError?.message || 'Unknown error'
        }`
      );
    }

    validBatch.forEach(q => {
      fingerprints.add(q.fingerprint);
      allQuestions.push(q);
    });
  }

  if (allQuestions.length !== QUESTION_COUNT) {
    throw new Error('Expected 10 questions.');
  }

  return allQuestions;
}

// START QUIZ
router.post('/start', auth, async (req, res) => {
  try {
    const { skill } = req.body;

    if (!skill || typeof skill !== 'string') {
      return res.status(400).json({
        message: 'Please select a valid skill.',
      });
    }

    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        message: 'User not found.',
      });
    }

    const selectedSkill = user.skillsToTeach.find(
      item => normalizeText(item) === normalizeText(skill)
    );

    if (!selectedSkill) {
      return res.status(400).json({
        message: 'You can only take quizzes for skills you teach.',
      });
    }

    const previousAttempts = await QuizAttempt.find({
      user: user._id,
      skill: selectedSkill,
    }).select('questions.question');

    const previousQuestions = previousAttempts.flatMap(attempt =>
      attempt.questions.map(q => q.question)
    );

    const generatedQuestions = await generateCompleteQuiz(
      selectedSkill,
      previousQuestions
    );

    const questionsForDatabase = generatedQuestions.map(q => ({
      questionId: new mongoose.Types.ObjectId().toString(),
      question: q.question,
      options: q.options,
      correctAnswer: q.correctAnswer,
      fingerprint: q.fingerprint,
    }));

    const attempt = await QuizAttempt.create({
      user: user._id,
      skill: selectedSkill,
      questions: questionsForDatabase,
      status: 'in_progress',
    });

    const safeQuestions = attempt.questions.map(q => ({
      questionId: q.questionId,
      question: q.question,
      options: q.options,
    }));

    return res.status(201).json({
      message: 'Quiz generated successfully.',
      attemptId: attempt._id,
      skill: selectedSkill,
      totalQuestions: safeQuestions.length,
      passingScore: PASS_PERCENTAGE,
      questions: safeQuestions,
    });

  } catch (error) {
    console.error('Start quiz error:', error);

    return res.status(500).json({
      message: error.message || 'Unable to generate quiz.',
    });
  }
});

// SUBMIT QUIZ
router.post('/:attemptId/submit', auth, async (req, res) => {
  try {
    const { attemptId } = req.params;
    const { answers } = req.body;

    if (!mongoose.Types.ObjectId.isValid(attemptId)) {
      return res.status(400).json({
        message: 'Invalid quiz attempt.',
      });
    }

    if (!Array.isArray(answers)) {
      return res.status(400).json({
        message: 'Please submit valid answers.',
      });
    }

    const attempt = await QuizAttempt.findOne({
      _id: attemptId,
      user: req.userId,
    });

    if (!attempt) {
      return res.status(404).json({
        message: 'Quiz attempt not found.',
      });
    }

    if (attempt.status === 'completed') {
      return res.status(400).json({
        message: 'This quiz has already been submitted.',
      });
    }

    const totalQuestions = attempt.questions.length;

    if (answers.length !== totalQuestions) {
      return res.status(400).json({
        message: `Please answer all ${totalQuestions} questions.`,
      });
    }

    let score = 0;
    const submittedAnswers = [];

    for (const question of attempt.questions) {
      const submitted = answers.find(
        answer => String(answer.questionId) === question.questionId
      );

      if (
        !submitted ||
        !['A', 'B', 'C', 'D'].includes(submitted.selectedOption)
      ) {
        return res.status(400).json({
          message: 'One or more answers are invalid.',
        });
      }

      if (submitted.selectedOption === question.correctAnswer) {
        score++;
      }

      submittedAnswers.push({
        questionId: question.questionId,
        selectedOption: submitted.selectedOption,
      });
    }

    const percentage = Math.round(
      (score / totalQuestions) * 100
    );

    const passed = percentage >= PASS_PERCENTAGE;

    attempt.answers = submittedAnswers;
    attempt.score = score;
    attempt.passed = passed;
    attempt.status = 'completed';

    await attempt.save();

    if (passed) {
      await User.findByIdAndUpdate(req.userId, {
        $addToSet: {
          verifiedSkills: attempt.skill,
        },
      });
    }

    return res.json({
      message: passed
        ? 'Congratulations! Your skill has been verified.'
        : 'You did not reach the passing score. You can try again.',
      skill: attempt.skill,
      score,
      totalQuestions,
      percentage,
      passingScore: PASS_PERCENTAGE,
      passed,
    });

  } catch (error) {
    console.error('Submit quiz error:', error);

    return res.status(500).json({
      message: 'Unable to submit quiz. Please try again.',
    });
  }
});

module.exports = router;
