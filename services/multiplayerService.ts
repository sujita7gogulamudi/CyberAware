import { getAuthHeaders } from './authService';

interface MultiplayerSession {
  _id: string;
  scenarioId: string;
  status: 'waiting' | 'in-progress' | 'completed';
  participants: Array<{
    userId: string;
    role: string;
    joinedAt: string;
    score: number;
    actions: Array<{
      type: string;
      timestamp: string;
      data: any;
    }>;
  }>;
  maxParticipants: number;
  createdAt: string;
  completedAt?: string;
  scenarioConfig: {
    timeLimit?: number;
    roles: Array<{
      name: string;
      description: string;
      objectives: string[];
    }>;
  };
}

import { API_BASE_URL } from './config';

const API_URL = `${API_BASE_URL}/api/multiplayer`;

export const multiplayerService = {
  async createSession(scenarioId: string, role: string, config: any, mode?: 'mitm' | 'live' | 'support') {
    const headers = getAuthHeaders();
    const response = await fetch(`${API_URL}/sessions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      body: JSON.stringify({
        scenarioId,
        role,
        mode,
        maxParticipants: 2,
        scenarioConfig: config,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to create session');
    }

    return response.json();
  },

  async joinSession(sessionId: string, role: string, roomCode?: string) {
    const headers = getAuthHeaders();
    const response = await fetch(`${API_URL}/sessions/${sessionId}/join`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      body: JSON.stringify({ role, roomCode }),
    });

    if (!response.ok) {
      throw new Error('Failed to join session');
    }

    return response.json();
  },

  async getAvailableSessions() {
    const headers = getAuthHeaders();
    const response = await fetch(`${API_URL}/sessions`, {
      headers,
    });

    if (!response.ok) {
      throw new Error('Failed to fetch sessions');
    }

    return response.json();
  },

  // Find a session by room code and join it
  async joinByCode(code: string, role: string) {
    if (!code) throw new Error('Code is required');
    // Fetch available sessions and search for matching room code
    const sessions = await this.getAvailableSessions();
    const found = sessions.find((s: any) => s.roomCode && s.roomCode.toString().trim().toUpperCase() === code.toString().trim().toUpperCase());
    if (!found) {
      throw new Error('No session with that code');
    }
    // Attempt to join via normal join endpoint (server validates code)
    return this.joinSession(found._id, role, code);
  },

  async getMultiplayerScenarios() {
    const headers = getAuthHeaders();
    const response = await fetch(`${API_URL}/scenarios`, { headers });
    if (!response.ok) {
      throw new Error('Failed to fetch multiplayer scenarios');
    }
    return response.json();
  },

  async getSessionDetails(sessionId: string) {
    const headers = getAuthHeaders();
    const response = await fetch(`${API_URL}/sessions/${sessionId}`, {
      headers,
    });

    if (!response.ok) {
      throw new Error('Failed to fetch session details');
    }

    return response.json();
  },

  async recordAction(sessionId: string, actionType: string, actionData: any) {
    const headers = getAuthHeaders();
    const response = await fetch(`${API_URL}/sessions/${sessionId}/actions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      body: JSON.stringify({ actionType, actionData }),
    });

    if (!response.ok) {
      throw new Error('Failed to record action');
    }

    return response.json();
  },

  async updateScore(sessionId: string, score: number) {
    const headers = getAuthHeaders();
    const response = await fetch(`${API_URL}/sessions/${sessionId}/score`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      body: JSON.stringify({ score }),
    });

    if (!response.ok) {
      throw new Error('Failed to update score');
    }

    return response.json();
  },
};