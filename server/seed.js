import { seedDatabase } from './utils/dbSeeder.js';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cyberaware';

async function run() {
  try {
    // Create data directory if it doesn't exist
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    const dataDir = path.join(__dirname, 'data');
    
    if (!fs.existsSync(dataDir)) {
      console.log('Creating data directory...');
      fs.mkdirSync(dataDir);
    }

    // Connect to MongoDB
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for manual seeding');

    // Force reseeding by clearing existing data
    // const { Scenario, User } = await import('./models/Scenario.js');
    // await Scenario.deleteMany({});
    // await User.deleteMany({});
    // console.log('Cleared existing data');
        // Import models robustly (works for default or named exports, and handles User being in a separate file)
    const scenarioMod = await import('./models/Scenario.js');
    const userMod = await import('./models/User.js').catch(() => null);

    // resolve Scenario and User whether they are default or named exports
    const Scenario = scenarioMod.default || scenarioMod.Scenario || scenarioMod.model || scenarioMod;
    const User = (userMod && (userMod.default || userMod.User)) || scenarioMod.User || null;

    if (!Scenario) {
      throw new Error('Unable to load Scenario model (check ./models/Scenario.js exports)');
    }
    if (!User) {
      throw new Error('Unable to load User model (check ./models/User.js exports)');
    }

    await Scenario.deleteMany({});
    await User.deleteMany({});
    console.log('Cleared existing data');


    // Run the seeder
    await seedDatabase();
    console.log('Manual seeding completed');

    await mongoose.disconnect();
    console.log('Disconnected');
  } catch (err) {
    console.error('Manual seeding failed:', err);
    process.exit(1);
  }
}

// Run if this script is executed directly
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  run().catch(console.error);
}
