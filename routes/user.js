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

    // Convert performanceByType Map to a plain object for JSON
    const performanceByType = {};
    if (user.dashboardStats.performanceByType instanceof Map) {
      for (const [type, data] of user.dashboardStats.performanceByType.entries()) {
        performanceByType[type] = {
          correct: data.correct || 0,
          total: data.total || 0,
          averageTime: data.averageTime || 0
        };
      }
    }

    // Filter out types with no activity
    Object.keys(performanceByType).forEach(type => {
      if (performanceByType[type].total === 0) {
        delete performanceByType[type];
      }
    });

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
    // Ensure dashboardStats exists
    if (!user.dashboardStats) {
      user.dashboardStats = {
        totalScore: 0,
        correctScenarios: 0,
        totalScenarios: 0,
        performanceByType: new Map(),
        history: []
      };
    }

    // Ensure performanceByType is initialized
    if (!user.dashboardStats.performanceByType) {
      user.dashboardStats.performanceByType = new Map();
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

    // Get existing performance data for this type
    const perfType = user.dashboardStats.performanceByType.get(scenarioType) || {
      correct: 0,
      total: 0,
      averageTime: 0
    };

    // Update type-specific stats
    perfType.total += 1;
    perfType.correct += safeCorrect ? 1 : 0;
    
    // Update average time
    perfType.averageTime = perfType.total === 1 
      ? safeTime 
      : ((perfType.averageTime || 0) * (perfType.total - 1) + safeTime) / perfType.total;

    // Store updated performance data
    user.dashboardStats.performanceByType.set(scenarioType, perfType);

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