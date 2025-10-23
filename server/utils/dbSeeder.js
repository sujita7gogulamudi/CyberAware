import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Scenario from '../models/Scenario.js';
import User from '../models/User.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function seedDatabase() {
  try {
    // Check if we need to seed default users
    const adminUser = await User.findOne({ username: 'admin' });
    const scenarioCount = await Scenario.countDocuments();

    if (adminUser && scenarioCount > 0) {
      console.log('Database already has admin user and scenarios, skipping seed');
      return;
    }

    console.log('Starting database seeding...');

    const baseScenariosPath = path.join(__dirname, '..', 'data', 'scenarios.json');
    const enhancedScenariosPath = path.join(__dirname, '..', 'data', 'enhanced-scenarios.json');

    if (!fs.existsSync(baseScenariosPath) || !fs.existsSync(enhancedScenariosPath)) {
      console.error('Scenario files not found');
      return;
    }

    const baseScenarios = JSON.parse(fs.readFileSync(baseScenariosPath, 'utf8'));
    const enhancedScenarios = JSON.parse(fs.readFileSync(enhancedScenariosPath, 'utf8'));

    const raw = JSON.stringify({
      scenarios: [...baseScenarios.scenarios, ...enhancedScenarios.scenarios]
    });
    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed.scenarios)) {
      console.error('Invalid scenarios.json format');
      return;
    }

    if (scenarioCount === 0) {
      const inserted = await Scenario.insertMany(parsed.scenarios);
      console.log(`Inserted ${inserted.length} scenarios`);
    }

    // Always try to ensure admin user exists
    if (!adminUser) {
      // Create default test users
      const defaultUsers = [
        {
          username: 'admin',
          password: await User.hashPassword('admin123'),
          role: 'admin'
        },
        {
          username: 'user1',
          password: await User.hashPassword('test123'),
          role: 'user'
        },
        {
          username: 'user2',
          password: await User.hashPassword('test123'),
          role: 'user'
        }
      ];

      // Delete any existing users first to ensure clean state
      await User.deleteMany({});
      const insertedUsers = await User.insertMany(defaultUsers);
      console.log(`Inserted ${insertedUsers.length} default users`);
    }

    console.log('Database seeding completed successfully');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
}