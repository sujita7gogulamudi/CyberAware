import mongoose from 'mongoose';

const roleSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  objectives: [{ type: String, required: true }],
});

const multiplayerScenarioSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  type: { type: String, default: 'MULTIPLAYER' },
  difficulty: { type: String, enum: ['EASY', 'MEDIUM', 'ADVANCED'], default: 'ADVANCED' },
  scenarioConfig: {
    timeLimit: { type: Number, default: 300 }, // 5 minutes
    roles: [roleSchema],
  },
});

const MultiplayerScenario = mongoose.model('MultiplayerScenario', multiplayerScenarioSchema);
export default MultiplayerScenario;
