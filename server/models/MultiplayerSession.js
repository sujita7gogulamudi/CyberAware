import mongoose from 'mongoose';

const multiplayerSessionSchema = new mongoose.Schema({
  scenarioId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MultiplayerScenario', // Corrected from 'Scenario' to 'MultiplayerScenario'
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
  // session-level mode: determines the flavour of the multiplayer experience
  mode: {
    type: String,
    enum: ['mitm', 'live', 'support'],
    default: 'mitm'
  },
  roomCode: {
    type: String,
    required: false,
    index: true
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

  const newAction = {
    type: actionType,
    data: actionData,
    timestamp: new Date()
  };

  participant.actions.push(newAction);

  // Simple game engine rules to create consequences and make the multiplayer interaction meaningful
  // Find the other participant (1v1 assumption)
  const other = this.participants.find(p => p.userId.toString() !== userId.toString());

  const pushActionFor = (p, type, data) => {
    p.actions.push({ type, data, timestamp: new Date() });
  };

  try {
    switch ((actionType || '').toLowerCase()) {
      case 'chat_message': {
        // chat messages are visible to both; if message contains a link flag, mark it
        // Nothing immediate here; wait for potential click by defender
        break;
      }
      case 'click_link': {
        // Defender clicked a link. If there is a recent attacker chat_message with isLink true, chance to compromise
        if (other) {
          const recentLink = (other.actions || []).slice().reverse().find(a => a.type === 'chat_message' && a.data && a.data.isLink);
          const successChance = recentLink ? 0.65 : 0.2; // higher if an attacker link exists
          const rnd = Math.random();
          if (rnd < successChance) {
            // compromise occurred
            pushActionFor(other, 'deliver_payload', { info: 'Link was clicked and payload delivered' });
            pushActionFor(participant, 'compromised', { info: 'Your system may be compromised after clicking a link' });
            // attacker can exfiltrate after compromise
            pushActionFor(other, 'exfiltrate', { info: 'Exfiltration started' });
          } else {
            pushActionFor(participant, 'no_compromise', { info: 'Link looked suspicious or was sandboxed' });
          }
        }
        break;
      }
      case 'submit_credentials': {
        // Defender submitted credentials (e.g., into a fake form)
        if (other) {
          pushActionFor(other, 'credentials_captured', { info: 'Credentials captured by attacker' });
          pushActionFor(participant, 'credentials_exfiltrated', { info: 'You submitted credentials — session compromised' });
        }
        break;
      }
      case 'deploy_ap': {
        // Attacker deployed a fake AP — may allow interception
        pushActionFor(participant, 'ap_deployed', { info: 'Fake access point deployed' });
        if (other) {
          // Defender might see suspicious APs on investigation
          pushActionFor(other, 'ap_detected_hint', { info: 'New access point detected by monitoring' });
        }
        break;
      }
      case 'intercept_traffic': {
        // Attacker attempts interception; success depends on prior AP deployment
        const ap = (participant.actions || []).some(a => a.type === 'ap_deployed');
        const success = ap ? Math.random() < 0.7 : Math.random() < 0.2;
        if (success) {
          pushActionFor(participant, 'traffic_intercepted', { info: 'Traffic intercepted successfully' });
          if (other) pushActionFor(other, 'suspicious_activity', { info: 'Network anomalies detected' });
        } else {
          pushActionFor(participant, 'intercept_failed', { info: 'Interception attempt failed' });
        }
        break;
      }
      case 'investigate': {
        // Defender investigated — reveal hints about APs or links
        if ((other && (other.actions || []).some(a => a.type === 'ap_deployed'))) {
          pushActionFor(participant, 'investigation_result', { info: 'Found evidence of a fake access point' });
        } else {
          pushActionFor(participant, 'investigation_result', { info: 'No obvious malicious activity found' });
        }
        break;
      }
      case 'block_ip': {
        // Blocking may stop further interception/exfiltration
        if (other && (other.actions || []).some(a => a.type === 'traffic_intercepted' || a.type === 'exfiltrate')) {
          pushActionFor(participant, 'block_result', { info: 'Block applied; further exfiltration mitigated' });
          pushActionFor(other, 'blocked', { info: 'Some attacker activity was blocked' });
        } else {
          pushActionFor(participant, 'block_result', { info: 'No active malicious IP found to block' });
        }
        break;
      }
      case 'request_verification': {
        // Defender asked for verification — create a system hint if attacker doesn't respond
        if (other) {
          pushActionFor(participant, 'verification_requested', { info: 'You requested verification from the agent' });
          // If attacker hasn't responded, auto-generate a timeline hint
          const attackerHasResponded = (other.actions || []).some(a => a.type === 'chat_message' && a.timestamp > new Date(newAction.timestamp).getTime() - 60000);
          if (!attackerHasResponded) {
            pushActionFor(participant, 'verification_hint', { info: 'No trustworthy verification provided yet' });
          }
        }
        break;
      }
      case 'report': {
        // Defender reported message — mark session and add admin note
        pushActionFor(participant, 'reported', { info: 'You reported the suspicious interaction' });
        if (other) pushActionFor(other, 'reported_by_defender', { info: 'Your account activity has been reported' });
        break;
      }
      default: {
        // Generic action types are recorded but may not have direct consequences
        break;
      }
    }
  } catch (e) {
    // Don't fail the whole action recording if side-effects throw
    console.error('Error processing multiplayer action consequences', e);
  }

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
