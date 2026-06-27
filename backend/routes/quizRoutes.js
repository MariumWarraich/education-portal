const express = require('express');
const Quiz = require('../models/Quiz');
const Progress = require('../models/Progress');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// GET /api/quizzes  (list, no correct answers leaked)
router.get('/', async (req, res) => {
  try {
    const { subject, level } = req.query;
    const filter = {};
    if (subject) filter.subject = subject;
    if (level) filter.level = level;

    const quizzes = await Quiz.find(filter).select('title subject level questions createdAt');
    const sanitized = quizzes.map((q) => ({
      _id: q._id,
      title: q.title,
      subject: q.subject,
      level: q.level,
      questionCount: q.questions.length,
      createdAt: q.createdAt,
    }));
    res.json(sanitized);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch quizzes', error: err.message });
  }
});

// GET /api/quizzes/:id  (questions + options only, correct answers stripped)
router.get('/:id', async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    const safeQuiz = {
      _id: quiz._id,
      title: quiz.title,
      subject: quiz.subject,
      level: quiz.level,
      questions: quiz.questions.map((q) => ({
        questionText: q.questionText,
        options: q.options,
      })),
    };
    res.json(safeQuiz);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch quiz', error: err.message });
  }
});

// POST /api/quizzes/:id/submit  { answers: [optionIndex, ...] }
router.post('/:id/submit', protect, async (req, res) => {
  try {
    const { answers } = req.body;
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    if (!Array.isArray(answers) || answers.length !== quiz.questions.length) {
      return res.status(400).json({ message: `Expected ${quiz.questions.length} answers` });
    }

    let score = 0;
    const correctAnswers = quiz.questions.map((q, i) => {
      const isCorrect = q.correctOptionIndex === answers[i];
      if (isCorrect) score += 1;
      return q.correctOptionIndex;
    });

    const pointsEarned = score * 10;

    const progress = await Progress.findOneAndUpdate(
      { user: req.user.id },
      {
        $push: {
          quizAttempts: {
            quiz: quiz._id,
            score,
            totalQuestions: quiz.questions.length,
            answers,
          },
        },
        $inc: { totalPoints: pointsEarned },
        $set: { lastActivityDate: new Date() },
      },
      { upsert: true, new: true }
    );

    res.json({
      score,
      totalQuestions: quiz.questions.length,
      correctAnswers,
      pointsEarned,
      totalPoints: progress.totalPoints,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to submit quiz', error: err.message });
  }
});

// POST /api/quizzes  (admin only)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { title, subject, level, relatedResource, questions } = req.body;
    if (!title || !subject || !Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({ message: 'title, subject and at least one question are required' });
    }
    const quiz = await Quiz.create({
      title, subject, level, relatedResource, questions, createdBy: req.user.id,
    });
    res.status(201).json(quiz);
  } catch (err) {
    res.status(500).json({ message: 'Failed to create quiz', error: err.message });
  }
});

// DELETE /api/quizzes/:id  (admin only)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const quiz = await Quiz.findByIdAndDelete(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    res.json({ message: 'Quiz deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete quiz', error: err.message });
  }
});

module.exports = router;
