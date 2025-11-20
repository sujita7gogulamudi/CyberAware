import { UserStats, ScenarioResult, SimulationType, UserAttempt } from '../types';
import { getAuthHeaders } from './authService';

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
        console.error('Failed to read user from localStorage', error);
        return getDefaultStats();
    }
};

import { API_BASE_URL } from './config';

export const fetchUserStats = async (): Promise<UserStats> => {
    // Use non-hook helper to read token from localStorage in services
    // (hooks can only be used inside React components)
    const headers = getAuthHeaders();
    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/profile`, {
            headers: {
                ...headers,
            },
        });
        if (!response.ok) {
            throw new Error('Failed to fetch user stats');
        }
        const data = await response.json();
        // Map server user/profile response to the UserStats shape expected by the UI
        const ds = data.dashboardStats || {};
        return {
            score: ds.totalScore || data.score || 0,
            totalScenarios: ds.totalScenarios || (data.completedScenarios ? data.completedScenarios.length : 0) || 0,
            correctScenarios: ds.correctScenarios || 0,
            streaks: {
                current: ds.currentStreak || 0,
                max: ds.maxStreak || 0,
            },
            performanceByType: (ds.performanceByType && !(ds.performanceByType instanceof Map)) ? ds.performanceByType : (ds.performanceByType ? Object.fromEntries(ds.performanceByType) : {}),
            history: (ds.history || []).map((entry: any) => ({
                vector: entry.scenarioType,
                score: entry.score || 0,
                correct: !!entry.correct,
                timestamp: entry.timestamp ? new Date(entry.timestamp).getTime() : Date.now(),
                selectedFlags: entry.selectedFlags || [],
                totalFlags: entry.totalFlags || 0,
                maxPossibleScore: entry.maxPossibleScore || 100
            }))
        };
    } catch (error) {
        console.error('Failed to fetch user stats:', error);
        return getUser();
    }
};

export const updateLocalStats = (result: ScenarioResult): UserStats => {
    const stats = getUser();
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

    stats.score += result.score;
    if (result.isCorrect && stats.streaks.current > 0 && stats.streaks.current % 3 === 0) {
        stats.score += 50;
    }

    const type = result.scenario.type;
    if (!stats.performanceByType[type]) {
        stats.performanceByType[type] = { correct: 0, total: 0 };
    }
    const typePerf = stats.performanceByType[type]!;
    typePerf.total += 1;
    if (result.isCorrect) {
        typePerf.correct += 1;
    }

    const attempt: UserAttempt = {
        vector: type,
        correct: result.isCorrect,
        timestamp: Date.now(),
        score: result.score,
        maxPossibleScore: result.maxPossibleScore,
        selectedFlags: result.selectedFlagIds,
        totalFlags: result.scenario.redFlags.length
    };

    stats.history = [...(stats.history || []).slice(-99), attempt];

    try {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(stats));
    } catch (error) {
        console.error('Failed to save user to localStorage', error);
    }

    return stats;
};

export const updateUserStats = async (result: ScenarioResult): Promise<UserStats> => {
    try {
        const headers = getAuthHeaders();
        const response = await fetch(`${API_BASE_URL}/api/user/dashboard-stats`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...headers,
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

        const updatedStats = await fetchUserStats();
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedStats));
        return updatedStats;
    } catch (error) {
        console.error('Failed to update server stats:', error);
        return updateLocalStats(result);
    }
};
