const express = require('express');
const Progress = require('../models/Progress');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/progress/me
router.get('/me', protect, async (req, res) => {
  try {
    let progress = await Progress.findOne({ user: req.user.id })
      .populate('resourcesViewed', 'title subject')
      .populate('quizAttempts.quiz', 'title subject');

    if (!progress) {
      progress = await Progress.create({ user: req.user.id });
    }

    res.json({
      resourcesViewed: progress.resourcesViewed,
      quizAttempts: progress.quizAttempts,
      totalPoints: progress.totalPoints,
      streak: progress.streak,
      lastActivityDate: progress.lastActivityDate,
      quizzesTaken: progress.quizAttempts.length,
      averageScorePercent: progress.quizAttempts.length
        ? Math.round(
            (progress.quizAttempts.reduce((sum, a) => sum + a.score / a.totalQuestions, 0) /
              progress.quizAttempts.length) * 100
          )
        : 0,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch progress', error: err.message });
  }
});

// GET /api/progress/leaderboard  (top 10 by points)
router.get('/leaderboard', async (req, res) => {
  try {
    const top = await Progress.find()
      .sort({ totalPoints: -1 })
      .limit(10)
      .populate('user', 'name');

    res.json(
      top.map((p) => ({
        name: p.user ? p.user.name : 'Unknown',
        totalPoints: p.totalPoints,
        quizzesTaken: p.quizAttempts.length,
      }))
    );
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch leaderboard', error: err.message });
  }
});

module.exports = router;
