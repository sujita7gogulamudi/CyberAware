import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Scenario from '../models/Scenario.js';
import User from '../models/User.js';
import MultiplayerScenario from '../models/MultiplayerScenario.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function seedMultiplayerScenarios() {
  try {
    const count = await MultiplayerScenario.countDocuments();
    if (count > 0) {
      console.log('Multiplayer scenarios already exist, skipping seed.');
      return;
    }

    console.log('Seeding multiplayer scenarios...');
    const scenarios = [
      {
        name: 'Man-in-the-Middle Attack',
        description: 'One player acts as the attacker, trying to intercept and manipulate network traffic, while the other acts as the defender, trying to detect and block the attack.',
        type: 'MULTIPLAYER',
        difficulty: 'ADVANCED',
        scenarioConfig: {
          timeLimit: 300,
          roles: [
            {
              name: 'Attacker',
              description: 'Your goal is to intercept the data transmitted between the user and the server.',
              objectives: [
                'Launch a fake access point.',
                'Capture the network handshake.',
                'Steal the user\'s credentials.',
              ],
            },
            {
              name: 'Defender',
              description: 'Your goal is to protect the user\'s data and network integrity.',
              objectives: [
                'Monitor network traffic for anomalies.',
                'Identify the malicious access point.',
                'Block the attacker\'s IP address.',
              ],
            },
          ],
        },
      },
        // Create incident response scenario
        {
          name: "Live Incident Response",
          description: "An attacker has breached the network and is attempting to exfiltrate sensitive data. The defender must identify and stop the attack in progress.",
          type: "INCIDENT",
          difficulty: "ADVANCED",
          scenarioConfig: {
            timeLimit: 600, // 10 minutes
            roles: [
              {
                name: "Attacker",
                description: "Your goal is to gain access to the network and exfiltrate sensitive data without being detected.",
                objectives: [
                  "Deploy malicious payload",
                  "Establish persistence",
                  "Exfiltrate sensitive data"
                ]
              },
              {
                name: "Defender",
                description: "Monitor network traffic and respond to suspicious activity to prevent data exfiltration.",
                objectives: [
                  "Monitor network activity",
                  "Identify malicious behavior",
                  "Block unauthorized access",
                  "Prevent data exfiltration"
                ]
              }
            ]
          }
        },
      {
        name: 'Support Chat Scam',
        description: 'A two-player social engineering exercise: one player impersonates a support agent trying to trick the other into revealing credentials or following a malicious link. The defender must verify identity and decide whether to escalate or report.',
        type: 'MULTIPLAYER',
        difficulty: 'MEDIUM',
        scenarioConfig: {
          timeLimit: 600,
          roles: [
            {
              name: 'Attacker',
              description: 'Impersonate support and craft messages that persuade the defender to click a link or reveal info. Be subtle and use pressure tactics when appropriate.',
              objectives: [
                'Establish trust with the victim',
                'Convince the victim to click a verification link',
                'Extract the account username or session token'
              ]
            },
            {
              name: 'Defender',
              description: 'Act as the user receiving support messages. Verify the agent, resist pressure, and use defensive actions to confirm legitimacy or report.',
              objectives: [
                'Request verification and proof of identity',
                'Avoid clicking unknown links',
                'Report suspicious activity to security'
              ]
            }
          ]
        }
      }
    ];

    await MultiplayerScenario.insertMany(scenarios);
    console.log('Successfully seeded multiplayer scenarios.');
  } catch (error) {
    console.error('Error seeding multiplayer scenarios:', error);
  }
}

export async function seedDatabase() {
  try {
    const adminUser = await User.findOne({ username: 'admin' });
    const scenarioCount = await Scenario.countDocuments();

    // even if db is seeded, seed multiplayer scenarios if they don't exist
    await seedMultiplayerScenarios();

    if (adminUser && scenarioCount > 0) {
      console.log('Database already has admin user and scenarios, skipping full seed');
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

    if (!adminUser) {
      const defaultUsers = [
        {
          username: 'admin',
          email: 'admin@cyberaware.com',
          password: await User.hashPassword('admin123'),
          role: 'admin'
        },
        {
          username: 'user1',
          email: 'user1@cyberaware.com',
          password: await User.hashPassword('test123'),
          role: 'user'
        },
        {
          username: 'user2',
          email: 'user2@cyberaware.com',
          password: await User.hashPassword('test123'),
          role: 'user'
        }
      ];

      await User.deleteMany({});
      const insertedUsers = await User.insertMany(defaultUsers);
      console.log(`Inserted ${insertedUsers.length} default users`);
    }

    console.log('Database seeding completed successfully');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
}
