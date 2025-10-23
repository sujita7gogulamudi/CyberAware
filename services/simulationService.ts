import { SimulationScenario, SimulationType } from '../types';
import { staticScenarios } from './staticScenarios';
import { getAuthHeaders } from './authService';

const BACKEND_URL = (globalThis as any)?.__CYBERAWARE_BACKEND_URL || 'http://localhost:4000';

// Fisher-Yates shuffle algorithm to randomize scenario order
const shuffleArray = <T>(array: T[]): T[] => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
};

export const getScenarios = async (
    type: SimulationType,
    count: number
): Promise<SimulationScenario[]> => {
    // Try to fetch from backend API first
    try {
        const url = `${BACKEND_URL}/api/scenarios?type=${encodeURIComponent(type)}&count=${encodeURIComponent(String(count))}`;
    const headers = getAuthHeaders();
    const res = await fetch(url, { cache: 'no-store', headers });
        if (res.ok) {
            const json = await res.json();
            if (Array.isArray(json.scenarios) && json.scenarios.length > 0) {
                return json.scenarios as SimulationScenario[];
            }
        }
        console.warn('Backend returned no scenarios or non-OK response, falling back to static scenarios');
    } catch (err) {
        console.warn('Could not reach backend, falling back to static scenarios', err);
    }

    // Fallback to local static scenarios
    const availableScenarios = staticScenarios[type];
    if (!availableScenarios || availableScenarios.length === 0) {
        console.error(`No static scenarios found for type: ${type}`);
        throw new Error(`Scenario module for '${type}' is currently unavailable.`);
    }
    
    const shuffled = shuffleArray(availableScenarios);

    // If we don't have enough unique scenarios, we can repeat them to meet the count.
    if (shuffled.length < count) {
        const needed = count - shuffled.length;
        const extras: SimulationScenario[] = [];
        for (let i = 0; i < needed; i++) {
            extras.push(shuffled[i % shuffled.length]);
        }
        return shuffleArray([...shuffled, ...extras]); // Re-shuffle to mix repeated items
    }
    
    return shuffled.slice(0, count);
};
