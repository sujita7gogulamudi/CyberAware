import express from 'express';
import MultiplayerSession from '../models/MultiplayerSession.js';
import MultiplayerScenario from '../models/MultiplayerScenario.js';
import { authenticateUser } from '../middleware/auth.js';

export default function (io) {
  const router = express.Router();

  // Get all available multiplayer scenarios
  router.get('/scenarios', authenticateUser, async (req, res) => {
    try {
      const scenarios = await MultiplayerScenario.find({});
      res.json(scenarios);
    } catch (error) {
      res.status(500).json({ message: 'Error fetching multiplayer scenarios', error: error.message });
    }
  });

  // Create a new multiplayer session
  router.post('/sessions', authenticateUser, async (req, res) => {
    try {
      const { scenarioId, role, mode } = req.body;

      // Validate that the scenario exists
      const scenario = await MultiplayerScenario.findById(scenarioId);
      if (!scenario) {
        return res.status(404).json({ message: 'Multiplayer scenario not found' });
      }
      
      // Generate a short room code for join-by-code flow
      const generateCode = (len = 6) => {
        const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
        let out = '';
        for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
        return out;
      };

      const session = new MultiplayerSession({
        scenarioId,
        maxParticipants: 2, // All multiplayer games are 1v1 for now
        participants: [{
          userId: req.user.id,
          role: role || 'Attacker', // Default to attacker if not specified
        }],
        mode: mode || 'mitm',
        scenarioConfig: scenario.scenarioConfig,
        roomCode: generateCode(6),
      });

      await session.save();
  io.emit('sessionCreated', session); // Notify all clients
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

      const existingParticipant = session.participants.find(p => p.userId.toString() === req.user.id);
      if (existingParticipant) {
        return res.status(400).json({ message: 'You are already in this session' });
      }

      // Use role from frontend
      const requestedRole = req.body.role;
      const providedCode = req.body.roomCode;
      // Validate room code if session has one
      if (session.roomCode) {
        if (!providedCode || providedCode.toString().trim().toUpperCase() !== session.roomCode.toString().trim().toUpperCase()) {
          return res.status(400).json({ message: 'Invalid room code' });
        }
      }
      if (!requestedRole) {
        return res.status(400).json({ message: 'Role is required to join session' });
      }
      // Prevent duplicate roles
      if (session.participants.some(p => p.role === requestedRole)) {
        return res.status(400).json({ message: 'This role is already taken. Please choose the other role.' });
      }
      await session.addParticipant(req.user.id, requestedRole);

      const populatedSession = await MultiplayerSession.findById(session._id).populate('participants.userId', 'username');

      // Emit updates to the specific session room so only participants receive them
      io.to(populatedSession._id.toString()).emit('sessionUpdated', populatedSession);
      res.json(populatedSession);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  });

  // Get available sessions
  router.get('/sessions', authenticateUser, async (req, res) => {
    try {
      const sessions = await MultiplayerSession.find({
        status: 'waiting',
        'participants.0': { $exists: true },
        'participants.1': { $exists: false } // Only find sessions with one participant
      })
      .populate('scenarioId', 'name description')
      .populate('participants.userId', 'username')
      .sort({ createdAt: -1 });

      // Server-side sanity filter: remove any sessions missing a populated scenario
      // or missing a valid first participant userId. This prevents stray/placeholder
      // sessions from being shown in the lobby.
      const filtered = sessions.filter(s => {
        if (!s) return false;
        if (!s.scenarioId) return false;
        if (!s.participants || s.participants.length === 0) return false;
        const firstUser = s.participants[0].userId;
        if (!firstUser) return false;
        try {
          // Don't return sessions created by the requesting user
          const firstUserId = typeof firstUser === 'string' ? firstUser : (firstUser._id || firstUser.id);
          if (firstUserId && firstUserId.toString() === req.user.id) return false;
        } catch (e) {
          // ignore and allow session through if we can't determine
        }
        return true;
      });

      res.json(filtered);
    } catch (error) {
      res.status(500).json({ message: 'Error fetching sessions', error: error.message });
    }
  });

  // Get specific session details
  router.get('/sessions/:sessionId', authenticateUser, async (req, res) => {
    try {
      const session = await MultiplayerSession.findById(req.params.sessionId)
        .populate('scenarioId')
        .populate('participants.userId', 'username');
      if (!session) return res.status(404).json({ message: 'Session not found' });
      res.json(session);
    } catch (error) {
      res.status(500).json({ message: 'Error fetching session', error: error.message });
    }
  });

  // Record an action in a session (e.g., attacker action or defender investigation)
  router.post('/sessions/:sessionId/actions', authenticateUser, async (req, res) => {
    try {
      const { actionType, actionData } = req.body;
      const session = await MultiplayerSession.findById(req.params.sessionId);
      if (!session) return res.status(404).json({ message: 'Session not found' });

      await session.recordAction(req.user.id, actionType, actionData);
      const populated = await MultiplayerSession.findById(session._id).populate('participants.userId', 'username');
  io.to(populated._id.toString()).emit('sessionUpdated', populated);
      res.json({ message: 'Action recorded' });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  });

  // Update participant score
  router.put('/sessions/:sessionId/score', authenticateUser, async (req, res) => {
    try {
      const { score } = req.body;
      const session = await MultiplayerSession.findById(req.params.sessionId);
      if (!session) return res.status(404).json({ message: 'Session not found' });

      await session.updateScore(req.user.id, score);
      const populated = await MultiplayerSession.findById(session._id).populate('participants.userId', 'username');
  io.to(populated._id.toString()).emit('sessionUpdated', populated);
      res.json({ message: 'Score updated' });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  });

  return router;
}
