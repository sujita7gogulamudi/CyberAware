import mongoose from 'mongoose';
import MultiplayerScenario from '../server/models/MultiplayerScenario.js';
import MultiplayerSession from '../server/models/MultiplayerSession.js';
import User from '../server/models/User.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cyberaware';

async function run() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB in internal simulation');

  const attacker = await User.findOne({ username: 'user1' });
  const defender = await User.findOne({ username: 'user2' });
  if (!attacker || !defender) {
    console.error('Seeded users not found');
    process.exit(1);
  }

  const scenarios = await MultiplayerScenario.find({});
  const support = scenarios.find(s => (s.name || '').toLowerCase().includes('support')) || scenarios[0];
  console.log('Using scenario:', support.name);

  // Create session
  const session = new MultiplayerSession({
    scenarioId: support._id,
    maxParticipants: 2,
    participants: [{ userId: attacker._id, role: 'Attacker' }],
    scenarioConfig: support.scenarioConfig,
  });
  await session.save();
  console.log('Session created', session._id.toString());

  // Add defender
  await session.addParticipant(defender._id, 'Defender');
  console.log('Defender joined');

  // Attacker sends benign message
  await session.recordAction(attacker._id, 'chat_message', { text: 'Hello, this is support. Can you confirm your username?', isLink: false, displayName: 'Support Agent' });

  // Attacker sends malicious link
  const maliciousLink = 'http://example.local/fake-login';
  await session.recordAction(attacker._id, 'chat_message', { text: 'Please click this verification link: ' + maliciousLink, isLink: true, displayName: 'Support Agent', link: maliciousLink });

  // Attacker deploys AP and intercepts
  await session.recordAction(attacker._id, 'deploy_ap', { ssid: 'FreeWiFi_Google' });
  await session.recordAction(attacker._id, 'intercept_traffic', {});

  // Defender investigates
  await session.recordAction(defender._id, 'investigate', {});

  // Defender clicks link
  await session.recordAction(defender._id, 'click_link', { link: maliciousLink });

  // Defender requests verification then reports
  await session.recordAction(defender._id, 'request_verification', {});
  await session.recordAction(defender._id, 'report', {});

  // Reload session with populated users
  const final = await MultiplayerSession.findById(session._id).populate('participants.userId', 'username');

  console.log('Final session actions by participant:');
  final.participants.forEach(p => {
    console.log('Participant:', p.userId.username, p.role);
    p.actions.forEach(a => {
      console.log('-', a.type, '-', a.data || '');
    });
  });

  await mongoose.disconnect();
  console.log('Disconnected');
}

run().catch(err => { console.error(err); process.exit(1); });
