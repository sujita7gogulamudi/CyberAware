import mongoose from 'mongoose';

const multiplayerSessionSchema = new mongoose.Schema({
  scenarioId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Scenario',
    required: true
  },
  status: {
    type: String,
    enum: ['waiting', 'in-progress', 'completed'],
    default: 'waiting'
  },
  participants: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    role: {
      type: String,
      required: true
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    score: {
      type: Number,
      default: 0
    },
    actions: [{
      type: {
        type: String,
        required: true
      },
      timestamp: {
        type: Date,
        default: Date.now
      },
      data: mongoose.Schema.Types.Mixed
    }]
  }],
  maxParticipants: {
    type: Number,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  completedAt: Date,
  scenarioConfig: {
    timeLimit: Number,
    roles: [{
      name: String,
      description: String,
      objectives: [String]
    }]
  }
});

multiplayerSessionSchema.methods.addParticipant = async function(userId, role) {
  if (this.participants.length >= this.maxParticipants) {
    throw new Error('Session is full');
  }
  
  if (this.participants.some(p => p.userId.toString() === userId.toString())) {
    throw new Error('User already in session');
  }

  this.participants.push({ userId, role });
  
  if (this.participants.length === this.maxParticipants) {
    this.status = 'in-progress';
  }
  
  await this.save();
  return this;
};

multiplayerSessionSchema.methods.recordAction = async function(userId, actionType, actionData) {
  const participant = this.participants.find(p => p.userId.toString() === userId.toString());
  if (!participant) {
    throw new Error('User not in session');
  }

  participant.actions.push({
    type: actionType,
    data: actionData,
    timestamp: new Date()
  });

  await this.save();
  return this;
};

multiplayerSessionSchema.methods.updateScore = async function(userId, score) {
  const participant = this.participants.find(p => p.userId.toString() === userId.toString());
  if (!participant) {
    throw new Error('User not in session');
  }

  participant.score = score;
  await this.save();
  return this;
};

const MultiplayerSession = mongoose.model('MultiplayerSession', multiplayerSessionSchema);
export default MultiplayerSession;