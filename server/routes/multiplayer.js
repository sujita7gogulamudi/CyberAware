import express from 'express';
import MultiplayerSession from '../models/MultiplayerSession.js';
import { authenticateUser } from '../middleware/auth.js';

const router = express.Router();

// Create a new multiplayer session
router.post('/sessions', authenticateUser, async (req, res) => {
  try {
    const { scenarioId, maxParticipants, scenarioConfig } = req.body;
    
    const session = new MultiplayerSession({
      scenarioId,
      maxParticipants,
      scenarioConfig,
      participants: [{
        userId: req.user._id,
        role: req.body.role
      }]
    });

    await session.save();
    res.status(201).json(session);
  } catch (error) {
    res.status(500).json({ message: 'Error creating session', error: error.message });
  }
});

// Join an existing session
router.post('/sessions/:sessionId/join', authenticateUser, async (req, res) => {
  try {
    const session = await MultiplayerSession.findById(req.params.sessionId);
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    await session.addParticipant(req.user._id, req.body.role);
    res.json(session);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Record an action in a session
router.post('/sessions/:sessionId/actions', authenticateUser, async (req, res) => {
  try {
    const { actionType, actionData } = req.body;
    const session = await MultiplayerSession.findById(req.params.sessionId);
    
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    await session.recordAction(req.user._id, actionType, actionData);
    res.json(session);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update participant score
router.put('/sessions/:sessionId/score', authenticateUser, async (req, res) => {
  try {
    const { score } = req.body;
    const session = await MultiplayerSession.findById(req.params.sessionId);
    
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }

    await session.updateScore(req.user._id, score);
    res.json(session);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get available sessions
router.get('/sessions', authenticateUser, async (req, res) => {
  try {
    const sessions = await MultiplayerSession.find({
      status: 'waiting',
      'participants.userId': { $ne: req.user._id }
    }).populate('scenarioId');
    
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching sessions', error: error.message });
  }
});

// Get session details
router.get('/sessions/:sessionId', authenticateUser, async (req, res) => {
  try {
    const session = await MultiplayerSession.findById(req.params.sessionId)
      .populate('scenarioId')
      .populate('participants.userId', 'username');
    
    if (!session) {
      return res.status(404).json({ message: 'Session not found' });
    }
    
    res.json(session);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching session', error: error.message });
  }
});

export default router;