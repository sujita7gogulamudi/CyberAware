

import React from 'react';
import { ScenarioResult, RedFlag } from '../../types';
import Button from '../ui/Button';
import Card from '../ui/Card';
import { Icon } from '../ui/Icon';
import SuspiciousSectionFeedback from '../ui/SuspiciousSectionFeedback';

interface ResultsScreenProps {
    results: ScenarioResult[];
    onRestart: () => void;
    onShowDashboard: () => void;
}

const ResultsScreen: React.FC<ResultsScreenProps> = ({ results, onRestart, onShowDashboard }) => {
    const correctCount = results.filter(r => r.isCorrect).length;
    const totalCount = results.length;
    const score = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
    
    const getScoreMessage = () => {
        if (score === 100) return "Perfect Score! You're a top-tier analyst.";
        if (score >= 80) return "Excellent work, Analyst. Your skills are sharp.";
        if (score >= 60) return "Good job. A few threats slipped by, but you're on the right track.";
        return "The threats were challenging. Review the debriefs and try again.";
    }

    return (
        <Card className="w-full max-w-2xl mx-auto text-center">
            <Icon name="trophy" className="w-20 h-20 text-yellow-400 mx-auto mb-4" />
            <h1 className="text-4xl font-bold text-brand-light mb-2 font-display text-glow">Simulation Complete</h1>
            <p className="text-lg text-brand-subtle mb-6">{getScoreMessage()}</p>
            
            <div className="bg-brand-primary p-6 rounded-lg mb-8">
                <h2 className="text-2xl text-brand-subtle font-display mb-2">Your Score</h2>
                <p className="text-7xl font-bold text-brand-accent">{score}%</p>
                <p className="text-xl text-brand-light">({correctCount} / {totalCount} correct)</p>
            </div>
            
             <div className="mb-8">
                <h2 className="text-xl font-bold text-brand-accent mb-4 font-display">Case Summary</h2>
                <div className="flex flex-wrap justify-center gap-4 mb-8">
                    {results.map((result, index) => (
                        <div 
                            key={index}
                            className={`w-16 h-16 flex flex-col items-center justify-center rounded-lg border-2 ${result.isCorrect ? 'border-green-500 bg-green-500/10' : 'border-red-500 bg-red-500/10'}`}
                            title={`Case ${index + 1}: ${result.isCorrect ? 'Correct' : 'Incorrect'}`}
                        >
                            <Icon name={result.isCorrect ? 'check' : 'close'} className={`w-8 h-8 ${result.isCorrect ? 'text-green-500' : 'text-red-500'}`} />
                            <span className="text-xs font-mono text-brand-subtle">#{index + 1}</span>
                        </div>
                    ))}
                </div>

                {results.map((result, index) => {
                    const allFlags = result.scenario.redFlags || [];
                    const selectedFlags = allFlags.filter(flag => result.selectedFlagIds.includes(flag.id));
                    const missedFlags = allFlags.filter(flag => !result.selectedFlagIds.includes(flag.id));
                    
                    // Calculate points - all positive rewards
                    const foundPoints = selectedFlags.length * 150; // Points for found flags
                    const participationPoints = missedFlags.length * 25; // Small points for attempting
                    const accuracyBonus = selectedFlags.length >= 3 ? 100 : 0; // Bonus for finding multiple flags
                    const completionBonus = 50; // Base points for completing the scenario
                    
                    const totalScore = foundPoints + participationPoints + accuracyBonus + completionBonus;
                    const maxScore = (allFlags.length * 150) + 100 + 50; // Max possible score including all bonuses

                    return (
                        <div key={index} className="mb-8">
                            <h3 className="text-xl font-bold mb-4">Case #{index + 1} Details</h3>
                            <SuspiciousSectionFeedback
                                selectedFlags={selectedFlags}
                                missedFlags={missedFlags}
                                totalScore={totalScore}
                                maxScore={maxScore}
                            />
                        </div>
                    );
                })}
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Button onClick={onRestart} variant="primary" className="flex items-center justify-center gap-2">
                    <Icon name="refresh" className="w-5 h-5"/>
                    <span>New Simulation</span>
                </Button>
                <Button onClick={onShowDashboard} variant="secondary" className="flex items-center justify-center gap-2">
                    <Icon name="dashboard" className="w-5 h-5" />
                    <span>View Dashboard</span>
                </Button>
            </div>
        </Card>
    );
};

export default ResultsScreen;
