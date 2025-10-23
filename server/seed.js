import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import Scenario from './models/Scenario.js';
import { fileURLToPath } from 'url';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cyberaware';

async function run() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB for seeding');

  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
const dataPath = path.join(__dirname, 'data', 'scenarios.json');
console.log('Reading file at:', dataPath);
if (!fs.existsSync(dataPath)) {
  console.error('File not found:', dataPath);
  process.exit(1);
}
const raw = fs.readFileSync(dataPath, 'utf8');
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
  await mongoose.disconnect();
  console.log('Disconnected');
}

run().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
