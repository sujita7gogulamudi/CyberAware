import { UserStats, ScenarioResult, SimulationType, UserAttempt } from '../types';
import { useAuth } from './authService';

const USER_STORAGE_KEY = 'cyberAwareUser';

const getDefaultStats = (): UserStats => ({
    score: 0,
    totalScenarios: 0,
    correctScenarios: 0,
    streaks: {
        current: 0,
        max: 0,
    },
    performanceByType: {},
    history: [],
});

export const getUser = (): UserStats => {
    try {
        const storedUser = localStorage.getItem(USER_STORAGE_KEY);
        if (storedUser) {
            const parsed = JSON.parse(storedUser);
            // Migration for users with old data structure
            if (!('score' in parsed)) {
                parsed.score = 0;
            }
            if (!('history' in parsed)) {
                parsed.history = [];
            }
            return parsed;
        }
        const defaultUser = getDefaultStats();
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(defaultUser));
        return defaultUser;
    } catch (error) {
        console.error("Failed to read user from localStorage", error);
        return getDefaultStats();
    }
};

export const fetchUserStats = async (): Promise<UserStats> => {
    const { getAuthHeaders } = useAuth();
    try {
        const response = await fetch('http://localhost:4000/api/auth/profile', {
            headers: {
                ...getAuthHeaders(),
            },
        });
        if (!response.ok) {
            throw new Error('Failed to fetch user stats');
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Failed to fetch user stats:', error);
        return getUser(); // Fallback to local storage
    }
};

export const updateLocalStats = (result: ScenarioResult): UserStats => {
    const stats = getUser();

    // Update basic stats
    stats.totalScenarios += 1;
    if (result.isCorrect) {
        stats.correctScenarios += 1;
        stats.streaks.current += 1;
        if (stats.streaks.current > stats.streaks.max) {
            stats.streaks.max = stats.streaks.current;
        }
    } else {
        stats.streaks.current = 0;
    }

    // Add the scenario score and apply streak bonus
    stats.score += result.score;
    if (result.isCorrect && stats.streaks.current > 0 && stats.streaks.current % 3 === 0) {
        stats.score += 50; // Streak bonus for every 3 correct answers in a row
    }

    // Per-type stats
    const type = result.scenario.type;
    if (!stats.performanceByType[type]) {
        stats.performanceByType[type] = { correct: 0, total: 0 };
    }
    const typePerf = stats.performanceByType[type]!;
    typePerf.total += 1;
    if (result.isCorrect) {
        typePerf.correct += 1;
    }

    // Add detailed history tracking
    const attempt: UserAttempt = {
        vector: type,
        correct: result.isCorrect,
        timestamp: Date.now(),
        score: result.score,
        maxPossibleScore: result.maxPossibleScore,
        selectedFlags: result.selectedFlagIds,
        totalFlags: result.scenario.redFlags.length
    };
    
    // Keep only the last 100 attempts
    stats.history = [...(stats.history || []).slice(-99), attempt];

    try {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(stats));
    } catch (error) {
        console.error("Failed to save user to localStorage", error);
    }
    
    return stats;
};

export const updateUserStats = async (result: ScenarioResult): Promise<UserStats> => {
    try {
        const { getAuthHeaders } = useAuth();
        const response = await fetch('http://localhost:4000/api/user/dashboard-stats', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeaders(),
            },
            body: JSON.stringify({
                scenarioType: result.scenario.type,
                score: result.score,
                correct: result.isCorrect,
                selectedFlags: result.selectedFlagIds,
                totalFlags: result.scenario.redFlags.length,
                maxPossibleScore: result.maxPossibleScore
            }),
        });

        if (!response.ok) {
            throw new Error('Failed to update server stats');
        }

        // Get updated stats from server
        const updatedStats = await fetchUserStats();

        // Update local storage as backup
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedStats));

        return updatedStats;
    } catch (error) {
        console.error('Failed to update server stats:', error);
        // Fallback to local update
        return updateLocalStats(result);
    }
};