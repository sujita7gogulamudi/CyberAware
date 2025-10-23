import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import Scenario from './models/Scenario.js';
import User from './models/User.js';
import { fileURLToPath } from 'url';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cyberaware';

async function run() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB for seeding');

  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
const baseScenariosPath = path.join(__dirname, 'data', 'scenarios.json');
const enhancedScenariosPath = path.join(__dirname, 'data', 'enhanced-scenarios.json');

console.log('Reading base scenarios from:', baseScenariosPath);
console.log('Reading enhanced scenarios from:', enhancedScenariosPath);

if (!fs.existsSync(baseScenariosPath)) {
  console.error('Base scenarios file not found:', baseScenariosPath);
  process.exit(1);
}

if (!fs.existsSync(enhancedScenariosPath)) {
  console.error('Enhanced scenarios file not found:', enhancedScenariosPath);
  process.exit(1);
}

const baseScenarios = JSON.parse(fs.readFileSync(baseScenariosPath, 'utf8'));
const enhancedScenarios = JSON.parse(fs.readFileSync(enhancedScenariosPath, 'utf8'));

const raw = JSON.stringify({
  scenarios: [...baseScenarios.scenarios, ...enhancedScenarios.scenarios]
});
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed.scenarios)) {
    console.error('Invalid scenarios.json format');
    process.exit(1);
  }

  // Clear existing scenarios (be careful in production)
  await Scenario.deleteMany({});
  console.log('Cleared existing scenarios');

  const inserted = await Scenario.insertMany(parsed.scenarios);
  console.log(`Inserted ${inserted.length} scenarios`);

  // Clear existing users
  await User.deleteMany({});
  console.log('Cleared existing users');

  // Create default test users
  const defaultUsers = [
    {
      username: 'admin',
      password: 'admin123',
      role: 'admin'
    },
    {
      username: 'user1',
      password: 'test123',
      role: 'user'
    },
    {
      username: 'user2',
      password: 'test123',
      role: 'user'
    }
  ];

  const insertedUsers = await User.create(defaultUsers);
  console.log(`Inserted ${insertedUsers.length} default users`);

  await mongoose.disconnect();
  console.log('Disconnected');
}

run().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
