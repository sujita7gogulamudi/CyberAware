import { UserStats, ScenarioResult, SimulationType, UserAttempt } from '../types';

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

export const updateUserStats = (result: ScenarioResult): UserStats => {
    const stats = getUser();

    // Overall stats
    stats.totalScenarios += 1;
    if (result.isCorrect) {
        stats.correctScenarios += 1;
        stats.streaks.current += 1;
        if (stats.streaks.current > stats.streaks.max) {
            stats.streaks.max = stats.streaks.current;
        }
    } else {
        stats.streaks.current = 0; // Reset streak on incorrect answer
    }
    
    // Scoring logic
    if (result.isCorrect) {
        stats.score += 100;
        if (stats.streaks.current > 0 && stats.streaks.current % 3 === 0) {
            stats.score += 50; // Streak bonus for every 3 correct answers in a row
        }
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

    // History tracking
    const attempt: UserAttempt = {
        vector: type,
        correct: result.isCorrect,
        timestamp: Date.now()
    };
    stats.history.push(attempt);

    try {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(stats));
    } catch (error) {
        console.error("Failed to save user to localStorage", error);
    }
    
    return stats;
};