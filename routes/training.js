import express from 'express';
import { authenticateUser } from '../middleware/auth.js';
import User from '../models/User.js';

const router = express.Router();

// Save training progress
router.post('/progress', authenticateUser, async (req, res) => {
  try {
    const { scenarioType, scenarioId, progress } = req.body;
    const userId = req.user.id;

    await User.findByIdAndUpdate(userId, {
      activeTrainingSession: {
        scenarioType,
        scenarioId,
        progress: {
          ...progress,
          startedAt: progress.startedAt || new Date()
        }
      }
    });

    res.json({ message: 'Progress saved successfully' });
  } catch (error) {
    console.error('Error saving progress:', error);
    res.status(500).json({ message: 'Failed to save progress' });
  }
});

// Get active training session
router.get('/active-session', authenticateUser, async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);
    
    if (!user.activeTrainingSession) {
      return res.json({ activeSession: null });
    }

    res.json({ activeSession: user.activeTrainingSession });
  } catch (error) {
    console.error('Error fetching active session:', error);
    res.status(500).json({ message: 'Failed to fetch active session' });
  }
});

// Clear active training session
router.delete('/active-session', authenticateUser, async (req, res) => {
  try {
    const userId = req.user.id;
    await User.findByIdAndUpdate(userId, {
      $unset: { activeTrainingSession: "" }
    });

    res.json({ message: 'Active session cleared' });
  } catch (error) {
    console.error('Error clearing active session:', error);
    res.status(500).json({ message: 'Failed to clear active session' });
  }
});

export default router;