import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import Scenario from './models/Scenario.js';

const app = express();
app.use(cors());
app.use(express.json());

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cyberaware';

mongoose.connect(MONGO_URI, {
  // options are managed by mongoose defaults
}).then(() => {
  console.log('Connected to MongoDB');
}).catch((err) => {
  console.error('MongoDB connection error:', err.message);
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// GET /api/scenarios?type=EMAIL&count=2
app.get('/api/scenarios', async (req, res) => {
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

// Serve static files for quick manual testing if needed
app.use('/static', express.static(path.join(__dirname, 'data')));

const PORT = process.env.PORT || 4000;
app.listen(PORT, '127.0.0.1', () => {
  console.log(`Server listening on port ${PORT}`);
});
