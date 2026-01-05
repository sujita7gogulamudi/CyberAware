import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import http from 'http';
import { Server } from 'socket.io';
import multiplayerRoutes from './routes/multiplayer.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import Scenario from './models/Scenario.js';
import User from './models/User.js';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*', // Be more specific in production
    methods: ['GET', 'POST'],
  },
});

app.use(cors());
app.use(express.json());

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cyberaware';
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

mongoose.connect(MONGO_URI, {
  // options are managed by mongoose defaults
}).then(async () => {
  console.log('Connected to MongoDB');
  // Import and run the database seeder
  const { seedDatabase } = await import('./utils/dbSeeder.js');
  await seedDatabase();
}).catch((err) => {
  console.error('MongoDB connection error:', err.message);
});

import { authenticateUser } from './middleware/auth.js';

import { generateOTP, sendOTPEmail } from './services/emailService.js';

// Auth routes
app.post('/api/auth/register/init', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser && existingUser.emailVerified) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Generate OTP
    const otp = generateOTP();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Update or create user with OTP
    if (existingUser) {
      existingUser.otp = otp;
      existingUser.otpExpires = otpExpires;
      existingUser.password = password; // Update password in case they changed it
      await existingUser.save();
    } else {
      const user = new User({
        username: email, // Use email as username
        email,
        password,
        otp,
        otpExpires,
        emailVerified: false,
      });
      await user.save();
    }

    // Send OTP email
    const emailSent = await sendOTPEmail(email, otp);
    if (!emailSent) {
      return res.status(500).json({ message: 'Failed to send verification email' });
    }

    res.json({ message: 'Verification code sent to your email' });
  } catch (error) {
    console.error('Registration init error:', error);
    res.status(500).json({ message: 'Error initializing registration', error: error.message });
  }
});

app.post('/api/auth/register/verify', async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email, otp, otpExpires: { $gt: new Date() } });
    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired verification code' });
    }

    // Mark email as verified and clear OTP
    user.emailVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    // Generate JWT token
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '24h' });

    res.status(201).json({
      message: 'Registration completed successfully',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Registration verify error:', error);
    res.status(500).json({ message: 'Error completing registration', error: error.message });
  }
});

// Legacy register endpoint (for backward compatibility)
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    const user = new User({
      username,
      password,
    });

    await user.save();
    
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '24h' });
    
    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        username: user.username,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Error registering user', error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    console.log('Login attempt for username:', username);
    
    const user = await User.findOne({ username });
    if (!user) {
      console.log('User not found:', username);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check if email is verified (skip for admin and legacy users)
    if (user.role !== 'admin' && !user.emailVerified) {
      return res.status(401).json({ message: 'Please verify your email before logging in' });
    }

    console.log('User found, comparing passwords');
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      console.log('Password mismatch for user:', username);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '24h' });

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Error logging in', error: error.message });
  }
});

app.get('/api/auth/profile', authenticateUser, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json({
      id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
      score: user.score || 0,
      dashboardStats: user.dashboardStats || {
        totalScore: 0,
        correctScenarios: 0,
        totalScenarios: 0,
        performanceByType: {},
        history: []
      }
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ message: 'Failed to fetch profile' });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// GET /api/scenarios?type=EMAIL&count=2
app.get('/api/scenarios', authenticateUser, async (req, res) => {
  try {
    const { type, count } = req.query;
    const query = {};
    if (type) query.type = type;
    let limit = parseInt(count || '10', 10);
    if (isNaN(limit) || limit < 1) limit = 10;
    console.log('API request /api/scenarios', { type, count });
    const scenarios = await Scenario.find(query).limit(limit).lean();
    console.log(`Returning ${scenarios.length} scenarios from DB`);
    res.json({ scenarios });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch scenarios' });
  }
});

// Import routes
import trainingRoutes from './routes/training.js';
import userRoutes from './routes/user.js';

// Use routes
app.use('/api/training', trainingRoutes);
app.use('/api/user', userRoutes);

// Serve static files for quick manual testing if needed
app.use('/static', express.static(path.join(__dirname, 'data')));

// Multiplayer routes
app.use('/api/multiplayer', multiplayerRoutes(io));

io.on('connection', (socket) => {
  console.log('a user connected');

  socket.on('disconnect', () => {
    console.log('user disconnected');
  });

  // Example of a custom event
  socket.on('chat message', (msg) => {
    io.emit('chat message', msg);
  });
  // Allow a client to join a session room so updates can be scoped
  socket.on('joinSession', (sessionId) => {
    try {
      socket.join(sessionId);
      console.log(`Socket ${socket.id} joined session room ${sessionId}`);
    } catch (e) {
      console.error('Failed to join session room', e);
    }
  });

  socket.on('leaveSession', (sessionId) => {
    try {
      socket.leave(sessionId);
      console.log(`Socket ${socket.id} left session room ${sessionId}`);
    } catch (e) {
      console.error('Failed to leave session room', e);
    }
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
