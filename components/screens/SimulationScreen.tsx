
import React, { useState, useEffect } from 'react';
import { SimulationScenario, ScenarioResult, SimulationType } from '../../types';
import { trainingPersistenceService } from '../../services/trainingPersistenceService';
import EmailSimulation from '../simulations/EmailSimulation';
import SmsSimulation from '../simulations/SmsSimulation';
import QrSimulation from '../simulations/QrSimulation';
import SocialMediaSimulation from '../simulations/SocialMediaSimulation';
import ChatScamSimulation from '../simulations/ChatScamSimulation';
import MitmSimulation from '../simulations/MitmSimulation';
import IncidentResponseSimulation from '../simulations/IncidentResponseSimulation';
import RansomwareSimulation from '../simulations/RansomwareSimulation';
import BitbSimulation from '../simulations/BitbSimulation';
import Toolkit from '../ui/Toolkit';
import AnalysisSubmit from '../ui/AnalysisSubmit';
import Debrief from '../ui/Debrief';
import { Icon } from '../ui/Icon';
import Button from '../ui/Button';

interface SimulationScreenProps {
    scenario: SimulationScenario;
    onComplete: (result: ScenarioResult) => void;
    currentQuestion: number;
    totalQuestions: number;
}

const SimulationScreen: React.FC<SimulationScreenProps> = ({ scenario, onComplete, currentQuestion, totalQuestions }) => {
    const [selectedFlagIds, setSelectedFlagIds] = useState<string[]>([]);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [result, setResult] = useState<ScenarioResult | null>(null);
    const [startTime] = useState<Date>(new Date());

    // Load saved progress on mount
    useEffect(() => {
        const loadProgress = async () => {
            const activeSession = await trainingPersistenceService.getActiveSession();
            if (activeSession && 
                activeSession.scenarioId === scenario.id && 
                activeSession.scenarioType === scenario.type) {
                setSelectedFlagIds(activeSession.progress.answers || []);
                if (activeSession.progress.score !== undefined) {
                    setIsSubmitted(true);
                    const allFlags = scenario.redFlags || [];
                    const selectedFlags = allFlags.filter(flag => activeSession.progress.answers.includes(flag.id));
                    const missedFlags = allFlags.filter(flag => !activeSession.progress.answers.includes(flag.id));
                    const totalScore = (selectedFlags.length * 150) + (missedFlags.length * 25) + (selectedFlags.length >= 3 ? 50 : 0);
                    
                    setResult({
                        scenario,
                        selectedFlagIds: activeSession.progress.answers,
                        isCorrect: activeSession.progress.score > 0,
                        score: totalScore,
                        maxPossibleScore: allFlags.length * 150
                    });
                }
            }
        };
        loadProgress();
    }, [scenario]);

    const handleToggleFlag = async (id: string) => {
        if (isSubmitted) return;
        const newSelectedFlags = selectedFlagIds.includes(id) 
            ? selectedFlagIds.filter(flagId => flagId !== id) 
            : [...selectedFlagIds, id];
        
        setSelectedFlagIds(newSelectedFlags);

        // Save progress
        await trainingPersistenceService.saveProgress(
            scenario.type,
            scenario.scenarioId,
            {
                currentStep: currentQuestion,
                answers: newSelectedFlags,
                score: 0,
                startedAt: startTime
            }
        );
    };

    const handleSubmit = async (isSafeSubmission: boolean) => {
        const { isPhishing } = scenario;
        const timeSpent = Date.now() - startTime.getTime();

        // Calculate base correctness
        const isCorrect = isPhishing ? !isSafeSubmission : isSafeSubmission;
        
        // Calculate score based on red flags
        const allFlags = scenario.redFlags || [];
        const selectedFlags = allFlags.filter(flag => selectedFlagIds.includes(flag.id));
        const missedFlags = allFlags.filter(flag => !selectedFlagIds.includes(flag.id));
        
        // Scoring:
        // - Each correctly identified flag: +150 points
        // - Each missed flag: +25 points (participation points)
        // - Bonus for finding 3+ flags: +50 points
        const totalScore = (selectedFlags.length * 150) + (missedFlags.length * 25) + (selectedFlags.length >= 3 ? 50 : 0);
        
        const scenarioResult: ScenarioResult = {
            scenario,
            selectedFlagIds,
            isCorrect,
            score: totalScore,
            maxPossibleScore: allFlags.length * 150 // Maximum possible score if all flags are found
        };
        
        // Save final progress and update stats
        await Promise.all([
            trainingPersistenceService.saveProgress(
                scenario.type,
                scenario.scenarioId,
                {
                    currentStep: currentQuestion,
                    answers: selectedFlagIds,
                    score: totalScore,
                    startedAt: startTime
                }
            ),
            trainingPersistenceService.updateStats(
                scenario.type,
                totalScore,
                isCorrect,
                timeSpent
            )
        ]);
        
        setResult(scenarioResult);
        setIsSubmitted(true);
    };

    const handleNext = async () => {
        if (result) {
            // Clear the active session when moving to next scenario
            await trainingPersistenceService.clearActiveSession();
            onComplete(result);
        }
    };

    const renderSimulation = () => {
        // Procedural simulations that handle their own completion logic
        switch (scenario.type) {
            case SimulationType.MITM:
                return <MitmSimulation scenario={scenario} content={scenario.content as any} onComplete={onComplete} />;
            case SimulationType.INCIDENT_RESPONSE:
                return <IncidentResponseSimulation scenario={scenario} content={scenario.content as any} onComplete={onComplete} />;
            case SimulationType.BITB:
                 return <BitbSimulation scenario={scenario} content={scenario.content as any} onComplete={onComplete} />;

            // Standard flag-based simulations
            case SimulationType.EMAIL:
                return <EmailSimulation content={scenario.content as any} redFlags={scenario.redFlags} selectedFlagIds={selectedFlagIds} onToggleFlag={handleToggleFlag} isSubmitted={isSubmitted} />;
            case SimulationType.SMS:
                return <SmsSimulation content={scenario.content as any} redFlags={scenario.redFlags} selectedFlagIds={selectedFlagIds} onToggleFlag={handleToggleFlag} isSubmitted={isSubmitted} />;
             case SimulationType.CHAT_SCAM:
                 return <ChatScamSimulation content={scenario.content as any} redFlags={scenario.redFlags} selectedFlagIds={selectedFlagIds} onToggleFlag={handleToggleFlag} isSubmitted={isSubmitted} />;
            case SimulationType.QR:
                return <QrSimulation content={scenario.content as any} redFlags={scenario.redFlags} selectedFlagIds={selectedFlagIds} onToggleFlag={handleToggleFlag} isSubmitted={isSubmitted} />;
            case SimulationType.SOCIAL:
                return <SocialMediaSimulation content={scenario.content as any} redFlags={scenario.redFlags} selectedFlagIds={selectedFlagIds} onToggleFlag={handleToggleFlag} isSubmitted={isSubmitted} />;
            case SimulationType.RANSOMWARE:
                return <RansomwareSimulation content={scenario.content as any} redFlags={scenario.redFlags} selectedFlagIds={selectedFlagIds} onToggleFlag={handleToggleFlag} isSubmitted={isSubmitted} />;
            default:
                return <div className="text-white">Unknown simulation type.</div>;
        }
    };
    
    // Determine layout based on simulation type
    const isProcedural = [SimulationType.MITM, SimulationType.INCIDENT_RESPONSE, SimulationType.BITB].includes(scenario.type);
    const showSidebar = !isProcedural;

    return (
        <div className="w-full h-screen flex flex-col items-center justify-center p-4">
            <div className={`w-full h-full max-w-7xl flex gap-4 ${isProcedural ? 'max-w-full' : ''}`}>
                {/* Main simulation view */}
                <div className={`h-full bg-brand-secondary rounded-lg overflow-hidden shadow-2xl ${showSidebar ? 'flex-[3]' : 'flex-1'}`}>
                    {renderSimulation()}
                </div>

                {/* Analysis panel for Standard simulations */}
                {showSidebar && (
                     <div className="flex-[1] h-full bg-brand-secondary rounded-lg p-4 flex flex-col shadow-lg">
                        <div className="text-center mb-4 pb-2 border-b border-brand-subtle/20">
                            <h2 className="text-2xl font-bold text-brand-light font-display">Case File</h2>
                             <p className="font-mono text-brand-accent">{currentQuestion} / {totalQuestions}</p>
                        </div>
                        <div className="flex-grow overflow-y-auto">
                            <Toolkit analysis={scenario.analysis} availableTools={scenario.availableTools} />
                        </div>
                        <AnalysisSubmit onSubmit={handleSubmit} hasSelection={selectedFlagIds.length > 0} />
                    </div>
                )}
            </div>

            {isSubmitted && result && (
                <Debrief result={result} onNext={handleNext} />
            )}
        </div>
    );
};

export default SimulationScreen;
