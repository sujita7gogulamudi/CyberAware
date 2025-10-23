import { SimulationScenario, SimulationType } from '../types';
import { staticScenarios } from './staticScenarios';

// Fisher-Yates shuffle algorithm to randomize scenario order
const shuffleArray = <T>(array: T[]): T[] => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
};

export const getScenarios = (
    type: SimulationType,
    count: number
): SimulationScenario[] => {
    const availableScenarios = staticScenarios[type];
    if (!availableScenarios || availableScenarios.length === 0) {
        console.error(`No static scenarios found for type: ${type}`);
        // In a real app, you might want a more robust fallback.
        // For now, we throw an error that will be caught in the UI.
        throw new Error(`Scenario module for '${type}' is currently unavailable.`);
    }
    
    const shuffled = shuffleArray(availableScenarios);

    // If we don't have enough unique scenarios, we can repeat them to meet the count.
    if (shuffled.length < count) {
        const needed = count - shuffled.length;
        const extras = [];
        for (let i = 0; i < needed; i++) {
            // Cycle through the available scenarios to fill the gap
            extras.push(shuffled[i % shuffled.length]);
        }
        return shuffleArray([...shuffled, ...extras]); // Re-shuffle to mix repeated items
    }
    
    return shuffled.slice(0, count);
};
