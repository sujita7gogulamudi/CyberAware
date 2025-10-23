import { SimulationType } from '../types';

interface TrainingProgress {
  currentStep: number;
  answers: any[];
  score: number;
  startedAt: Date;
}

interface DashboardStats {
  score: number;
  totalScenarios: number;
  correctScenarios: number;
  streaks: {
    current: number;
    max: number;
  };
  performanceByType: {
    [key in SimulationType]?: {
      correct: number;
      total: number;
      averageTime?: number;
    };
  };
  history: Array<{
    vector: string;
    score: number;
    correct: boolean;
    timestamp: number;
    selectedFlags: string[];
    totalFlags: number;
    maxPossibleScore: number;
  }>;
}

const BACKEND_URL = (globalThis as any)?.__CYBERAWARE_BACKEND_URL || 'http://localhost:4000';

export const trainingPersistenceService = {
  // Save current training progress
  async saveProgress(scenarioType: SimulationType, scenarioId: string, progress: TrainingProgress): Promise<void> {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No authentication token found');

      const response = await fetch(`${BACKEND_URL}/api/training/progress`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          scenarioType,
          scenarioId,
          progress
        })
      });
      
      // Check for token refresh
      const newToken = response.headers.get('X-New-Token');
      if (newToken) {
        localStorage.setItem('token', newToken);
      }
    } catch (error) {
      console.error('Failed to save training progress:', error);
      // Also save to localStorage as backup
      localStorage.setItem('trainingProgress', JSON.stringify({
        scenarioType,
        scenarioId,
        progress,
        timestamp: new Date().toISOString()
      }));
    }
  },

  // Resume training session
  async getActiveSession(): Promise<{
    scenarioType: SimulationType;
    scenarioId: string;
    progress: TrainingProgress;
  } | null> {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No authentication token found');

      const response = await fetch(`${BACKEND_URL}/api/training/active-session`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch active session');
      }

      const data = await response.json();
      return data.activeSession;
    } catch (error) {
      console.error('Failed to fetch active session:', error);
      // Try to recover from localStorage
      const savedProgress = localStorage.getItem('trainingProgress');
      if (savedProgress) {
        const parsed = JSON.parse(savedProgress);
        // Only return if saved within last hour
        if (new Date().getTime() - new Date(parsed.timestamp).getTime() < 3600000) {
          return {
            scenarioType: parsed.scenarioType,
            scenarioId: parsed.scenarioId,
            progress: parsed.progress
          };
        }
      }
      return null;
    }
  },

  // Clear active session
  async clearActiveSession(): Promise<void> {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No authentication token found');

      await fetch(`${BACKEND_URL}/api/training/active-session`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      localStorage.removeItem('trainingProgress');
    } catch (error) {
      console.error('Failed to clear active session:', error);
    }
  },

  // Get dashboard stats
  async getDashboardStats(): Promise<DashboardStats> {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No authentication token found');

      const response = await fetch(`${BACKEND_URL}/api/user/dashboard-stats`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      // Check for token refresh
      const newToken = response.headers.get('X-New-Token');
      if (newToken) {
        localStorage.setItem('token', newToken);
      }

      if (!response.ok) {
        console.error('Dashboard stats error:', response.status, await response.text());
        throw new Error('Failed to fetch dashboard stats');
      }

      const data = await response.json();
      // Convert server response to UserStats format expected by the UI
      return {
        score: data.stats.totalScore || 0,
        totalScenarios: data.stats.totalScenarios || 0,
        correctScenarios: data.stats.correctScenarios || 0,
        streaks: {
          current: data.stats.currentStreak || 0,
          max: data.stats.maxStreak || 0
        },
        performanceByType: data.stats.performanceByType || {},
        history: (data.stats.history || []).map((entry: any) => ({
          vector: entry.scenarioType as SimulationType,
          score: entry.score || 0,
          correct: !!entry.correct,
          timestamp: new Date(entry.timestamp).getTime(),
          selectedFlags: entry.selectedFlags || [],
          totalFlags: entry.totalFlags || 0,
          maxPossibleScore: entry.maxPossibleScore || 100
        }))
      };
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
      // Return empty stats as fallback
        return {
          score: 0,
          totalScenarios: 0,
          correctScenarios: 0,
          streaks: { current: 0, max: 0 },
          performanceByType: {},
          history: []
        };
    }
  },

  // Update dashboard stats after completing a scenario
  async updateStats(
    scenarioType: SimulationType,
    score: number,
    correct: boolean,
    timeSpent: number
  ): Promise<void> {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No authentication token found');

      await fetch(`${BACKEND_URL}/api/user/dashboard-stats`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          scenarioType,
          score,
          correct,
          timeSpent
        })
      });
    } catch (error) {
      console.error('Failed to update dashboard stats:', error);
    }
  }
};