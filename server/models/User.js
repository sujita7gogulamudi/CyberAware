import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
  emailVerified: {
    type: Boolean,
    default: false,
  },
  otp: {
    type: String,
  },
  otpExpires: {
    type: Date,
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
        correct: { type: Number, default: 0 },
        total: { type: Number, default: 0 },
        averageTime: { type: Number, default: 0 }
      },
      default: () => new Map()
    },
    history: [{
      scenarioType: { 
        type: String,
        required: true,
        enum: [
          'EMAIL',
          'SMS',
          'QR',
          'SOCIAL',
          'CHAT_SCAM',
          'MITM',
          'INCIDENT_RESPONSE',
          'RANSOMWARE',
          'BITB'
        ]
      },
      score: Number,
      correct: Boolean,
      timestamp: Date,
      selectedFlags: [String],
      totalFlags: Number,
      maxPossibleScore: Number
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
    console.log('Password hashed successfully for user:', this.username);
    next();
  } catch (error) {
    console.error('Error hashing password for user:', this.username, error);
    next(error);
  }
});

// Static method to hash password
userSchema.statics.hashPassword = async function(password) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    if (!this.password) {
      console.error('No password hash found for user:', this.username);
      return false;
    }
    const isMatch = await bcrypt.compare(candidatePassword, this.password);
    console.log('Password comparison result for user:', this.username, isMatch);
    return isMatch;
  } catch (error) {
    console.error('Error comparing passwords for user:', this.username, error);
    return false;
  }
};

const User = mongoose.model('User', userSchema);
export default User;