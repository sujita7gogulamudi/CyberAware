import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user',
  },
  score: {
    type: Number,
    default: 0,
  },
  completedScenarios: [{
    scenarioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Scenario',
    },
    score: Number,
    completedAt: Date,
  }],
  currentMultiplayerSessions: [{
    sessionId: String,
    role: String,
    scenarioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Scenario',
    },
  }],
  activeTrainingSession: {
    scenarioType: String,
    scenarioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Scenario',
    },
    progress: {
      currentStep: Number,
      answers: Array,
      score: Number,
      startedAt: Date
    }
  },
  dashboardStats: {
    totalScore: { type: Number, default: 0 },
    correctScenarios: { type: Number, default: 0 },
    totalScenarios: { type: Number, default: 0 },
    performanceByType: {
      type: Map,
      of: {
        correct: Number,
        total: Number,
        averageTime: Number
      }
    },
    history: [{
      scenarioType: String,
      score: Number,
      correct: Boolean,
      timestamp: Date
    }]
  }
}, {
  timestamps: true,
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    console.log('Password hashed successfully');
    next();
  } catch (error) {
    console.error('Error hashing password:', error);
    next(error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    const isMatch = await bcrypt.compare(candidatePassword, this.password);
    console.log('Password comparison result:', isMatch);
    return isMatch;
  } catch (error) {
    console.error('Error comparing passwords:', error);
    return false;
  }
};

const User = mongoose.model('User', userSchema);
export default User;