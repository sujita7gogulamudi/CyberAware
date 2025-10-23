import express from 'express';
import { authenticateUser } from '../middleware/auth.js';
import User from '../models/User.js';

const router = express.Router();

// Get dashboard stats
router.get('/dashboard-stats', authenticateUser, async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);
    
    if (!user.dashboardStats) {
      return res.json({
        stats: {
          totalScore: 0,
          correctScenarios: 0,
          totalScenarios: 0,
          performanceByType: {},
          history: []
        }
      });
    }

    // Ensure performanceByType is returned as a plain object (Maps don't serialize well to JSON)
    let performanceByType = {};
    if (user.dashboardStats.performanceByType) {
      if (user.dashboardStats.performanceByType instanceof Map) {
        performanceByType = Object.fromEntries(user.dashboardStats.performanceByType);
      } else {
        // It might be stored as a plain object in some documents - use it directly
        performanceByType = user.dashboardStats.performanceByType;
      }
    }

    res.json({ stats: {
      totalScore: user.dashboardStats.totalScore || 0,
      correctScenarios: user.dashboardStats.correctScenarios || 0,
      totalScenarios: user.dashboardStats.totalScenarios || 0,
      performanceByType,
      history: user.dashboardStats.history || []
    }});
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ message: 'Failed to fetch dashboard stats' });
  }
});

// Update dashboard stats
router.post('/dashboard-stats', authenticateUser, async (req, res) => {
  try {
    const { scenarioType, score, correct, timeSpent } = req.body;
    const userId = req.user.id;
    const user = await User.findById(userId);

    // Initialize stats if they don't exist
    if (!user.dashboardStats) {
      user.dashboardStats = {
        totalScore: 0,
        correctScenarios: 0,
        totalScenarios: 0,
        performanceByType: new Map(),
        history: []
      };
    }
    // Ensure performanceByType is a Map so we can use .get/.set
    if (!user.dashboardStats.performanceByType) {
      user.dashboardStats.performanceByType = new Map();
    } else if (!(user.dashboardStats.performanceByType instanceof Map)) {
      // Convert plain object to Map for manipulation
      try {
        user.dashboardStats.performanceByType = new Map(Object.entries(user.dashboardStats.performanceByType));
      } catch (e) {
        user.dashboardStats.performanceByType = new Map();
      }
    }

    // Ensure numeric defaults
    const safeScore = typeof score === 'number' ? score : Number(score) || 0;
    const safeCorrect = !!correct;
    const safeTime = typeof timeSpent === 'number' ? timeSpent : Number(timeSpent) || 0;

    // Update total stats
    user.dashboardStats.totalScore = (user.dashboardStats.totalScore || 0) + safeScore;
    user.dashboardStats.totalScenarios = (user.dashboardStats.totalScenarios || 0) + 1;
    if (safeCorrect) {
      user.dashboardStats.correctScenarios = (user.dashboardStats.correctScenarios || 0) + 1;
    }

    // Update type-specific stats
    const perfMap = user.dashboardStats.performanceByType;
    const existing = perfMap.get(scenarioType) || { correct: 0, total: 0, averageTime: 0 };
    const updated = { ...existing };
    updated.total = (existing.total || 0) + 1;
    updated.correct = (existing.correct || 0) + (safeCorrect ? 1 : 0);
    // Update average time
    const oldTotal = (existing.total || 0);
    updated.averageTime = oldTotal === 0
      ? safeTime
      : ((existing.averageTime || 0) * oldTotal + safeTime) / updated.total;

    perfMap.set(scenarioType, updated);

    // Add to history
    user.dashboardStats.history = user.dashboardStats.history || [];
    // Accept optional extra metadata from client and store it in history
    const { selectedFlags = [], totalFlags = 0, maxPossibleScore = undefined } = req.body || {};

    user.dashboardStats.history.push({
      scenarioType,
      score: safeScore,
      correct: safeCorrect,
      timestamp: new Date(),
      selectedFlags,
      totalFlags,
      maxPossibleScore
    });

    // Limit history to last 100 entries
    if (user.dashboardStats.history.length > 100) {
      user.dashboardStats.history = user.dashboardStats.history.slice(-100);
    }

    await user.save();

    res.json({ message: 'Stats updated successfully' });
  } catch (error) {
    console.error('Error updating dashboard stats:', error);
    res.status(500).json({ message: 'Failed to update stats' });
  }
});

export default router;