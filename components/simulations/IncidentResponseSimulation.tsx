
import React, { useState, useEffect, useRef } from 'react';
import { IncidentResponseContent, SimulationScenario, ScenarioResult } from '../../types';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { Icon } from '../ui/Icon';

interface IncidentResponseSimulationProps {
    scenario: SimulationScenario;
    content: IncidentResponseContent;
    onComplete: (result: ScenarioResult) => void;
}

type GameState = 'briefing' | 'running' | 'won' | 'lost_time' | 'lost_goal' | 'lost_threat';

const formatTime = (seconds: number) => {
    if (seconds < 0) return '00:00';
    const wholeSecs = Math.floor(seconds);
    const mins = Math.floor(wholeSecs / 60);
    const secs = wholeSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

const GAME_TICK_MS = 3000; // 3 seconds for faster pace

const getRandomizedNextEventTime = (baseTime: number): number => {
    const reducedTime = Math.max(15, Math.floor(baseTime * 0.3));
    const variance = reducedTime * 0.3;
    const minTime = Math.max(10, reducedTime - variance);
    const maxTime = reducedTime + variance;
    return Math.floor(Math.random() * (maxTime - minTime + 1)) + minTime;
};


const IncidentResponseSimulation: React.FC<IncidentResponseSimulationProps> = ({ scenario, content, onComplete }) => {
    const [gameState, setGameState] = useState<GameState>('briefing');
    const [totalTimeLeft, setTotalTimeLeft] = useState(content.totalTime);
    const [nextEventTimeLeft, setNextEventTimeLeft] = useState(0);
    const [eventLog, setEventLog] = useState<string[]>([]);
    const [currentEventIndex, setCurrentEventIndex] = useState(0);
    
    // New strategic state variables
    const [actionPoints, setActionPoints] = useState(content.initialActionPoints);
    const [threatLevel, setThreatLevel] = useState(0);
    const [activeThreats, setActiveThreats] = useState<Set<string>>(new Set()); // Set of event IDs
    const [remediatedThreats, setRemediatedThreats] = useState<Set<string>>(new Set()); // Set of event IDs
    const [criticalEvent, setCriticalEvent] = useState<string | null>(null);

    const logRef = useRef<HTMLDivElement>(null);

    // Scroll log to bottom on new message
    useEffect(() => {
        if (logRef.current) {
            logRef.current.scrollTop = logRef.current.scrollHeight;
        }
    }, [eventLog]);

    // Main Countdown Timer (per second)
    useEffect(() => {
        if (gameState !== 'running') return;

        const timer = setInterval(() => {
            setTotalTimeLeft(prev => prev - 1);
            setNextEventTimeLeft(prev => prev - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [gameState]);

    // Game Tick Timer (every 3 seconds) for AP and Threat regeneration
    useEffect(() => {
        if (gameState !== 'running') return;
        
        const tickTimer = setInterval(() => {
            // Regenerate Action Points
            setActionPoints(prev => Math.min(content.maxActionPoints, prev + content.actionPointsPerTick));
            
            // Increase Threat Level for each active threat
            const threatIncrease = activeThreats.size * content.threatIncreasePerTick;
            if (threatIncrease > 0) {
                setThreatLevel(prev => {
                    const newThreat = Math.min(content.maxThreatLevel, prev + threatIncrease)
                    if (newThreat > prev) {
                         addLog(`[SYSTEM] Threat Level increasing due to unhandled hostile activity...`, 'system');
                    }
                    return newThreat;
                });
            }

        }, GAME_TICK_MS);

        return () => clearInterval(tickTimer);
    }, [gameState, activeThreats]);
    
    // Check for loss conditions
    useEffect(() => {
        if (gameState !== 'running') return;
        if (totalTimeLeft <= 0) {
            setGameState('lost_time');
            addLog('MISSION FAILED: Time expired. The adversary has achieved their objective.', 'fail');
        }
        if (threatLevel >= content.maxThreatLevel) {
            setGameState('lost_threat');
            addLog('MISSION FAILED: Network integrity compromised. Threat level critical.', 'fail');
        }
    }, [totalTimeLeft, threatLevel, gameState]);

    // Attacker event trigger logic
     useEffect(() => {
        if (gameState === 'running' && nextEventTimeLeft <= 0) {
            const event = content.events[currentEventIndex];
            if (event) {
                if(event.isCritical) {
                    addLog(`[CRITICAL] ${event.description} | Evidence: ${event.evidence.type}(${event.evidence.value})`, 'critical');
                    setCriticalEvent(event.description);
                } else {
                    addLog(`[ATTACKER] ${event.description} | Evidence: ${event.evidence.type}(${event.evidence.value})`, 'attacker');
                }
                setActiveThreats(prev => new Set(prev).add(event.id));
                setThreatLevel(prev => Math.min(content.maxThreatLevel, prev + event.threatIncrease));
                
                if (currentEventIndex === content.events.length - 1) {
                    // This was the last event, attacker wins
                    setGameState('lost_goal');
                    addLog(`MISSION FAILED: Attacker goal achieved: ${content.attackerGoal}`, 'fail');
                } else {
                    setCurrentEventIndex(prev => prev + 1);
                    const nextEventBaseTime = content.events[currentEventIndex + 1]?.timeToNextEvent;
                    if (nextEventBaseTime) {
                        const randomizedTime = getRandomizedNextEventTime(nextEventBaseTime);
                        setNextEventTimeLeft(randomizedTime);
                        addLog(`[SYSTEM] Hostile activity has subsided, but for how long?`, 'system');
                    } else {
                         setNextEventTimeLeft(9999);
                    }
                }
            }
        }
    }, [nextEventTimeLeft, gameState, currentEventIndex, content]);

    const addLog = (message: string, type: 'attacker' | 'user' | 'system' | 'success' | 'fail' | 'info' | 'critical') => {
        const timestamp = new Date().toLocaleTimeString();
        setEventLog(prev => [...prev, `[${timestamp}] [${type.toUpperCase()}] ${message}`]);
    };

    const handleStart = () => {
        addLog(`Incident Response Started. Good luck, Analyst.`, 'info');
        const firstEventTime = getRandomizedNextEventTime(content.events[0].timeToNextEvent);
        setNextEventTimeLeft(firstEventTime);
        addLog('[SYSTEM] Adversary is preparing their first move...', 'system');
        setGameState('running');
    };
    
    const handleAction = (action: IncidentResponseContent['remediationActions'][0]) => {
        if (actionPoints < action.actionPointCost) {
            addLog(`Not enough Action Points to perform: ${action.description}`, 'system');
            return;
        }

        setActionPoints(prev => prev - action.actionPointCost);
        addLog(`Action taken: ${action.description} (Cost: ${action.actionPointCost} AP)`, 'user');

        if (activeThreats.has(action.counterMeasuresEventId)) {
            addLog(`Action successful: ${action.description}`, 'success');
            
            setThreatLevel(prev => Math.max(0, prev - action.threatDecrease));

            const correspondingEvent = content.events.find(e => e.id === action.counterMeasuresEventId);
            if (correspondingEvent?.isCritical) {
                setCriticalEvent(null); // Clear the critical event
            }

            setActiveThreats(prev => {
                const newThreats = new Set(prev);
                newThreats.delete(action.counterMeasuresEventId);
                return newThreats;
            });
            const newRemediated = new Set(remediatedThreats).add(action.counterMeasuresEventId);
            setRemediatedThreats(newRemediated);

            if (newRemediated.size === content.remediationActions.length) {
                setGameState('won');
                addLog(`THREAT NEUTRALIZED: All remediation actions completed. Mission success.`, 'success');
            }

        } else {
            addLog(`Action ineffective: ${action.description}. No active threat matched.`, 'fail');
        }
    };

    const handleComplete = (isCorrect: boolean) => {
        onComplete({
            scenario,
            selectedFlagIds: [],
            isCorrect
        });
    };
    
    if (gameState === 'briefing') {
        return (
            <div className="w-full h-full flex items-center justify-center p-4">
                <Card className="max-w-2xl text-center">
                    <Icon name="alert" className="w-16 h-16 mx-auto text-yellow-400 mb-4" />
                    <h1 className="text-3xl font-bold text-brand-light mb-2 font-display text-glow">New High-Priority Incident</h1>
                    <h2 className="text-lg font-display text-brand-accent mb-4">INCIDENT RESPONSE PROTOCOL ENGAGED</h2>
                    <p className="text-brand-subtle bg-brand-primary p-4 rounded-md mb-6">{content.briefing}</p>
                    <Button onClick={handleStart}>Begin Investigation</Button>
                </Card>
            </div>
        );
    }

    const isGameOver = gameState === 'won' || gameState === 'lost_time' || gameState === 'lost_goal' || gameState === 'lost_threat';
    const threatPercentage = (threatLevel / content.maxThreatLevel) * 100;
    const apPercentage = (actionPoints / content.maxActionPoints) * 100;

    const getLogLineColor = (line: string) => {
        if (line.includes('[CRITICAL]')) return 'text-red-500 font-bold animate-pulse';
        if (line.includes('[ATTACKER]')) return 'text-yellow-400';
        if (line.includes('[USER]')) return 'text-blue-400';
        if (line.includes('[SUCCESS]')) return 'text-green-400';
        if (line.includes('[FAIL]')) return 'text-red-500';
        if (line.includes('[SYSTEM]')) return 'text-gray-500';
        return 'text-brand-light';
    };

    return (
        <div className={`w-full h-full p-4 flex flex-col gap-4 font-mono transition-all duration-500 ${criticalEvent ? 'shadow-inner-red' : ''}`}>
             <style>{`.shadow-inner-red { box-shadow: inset 0 0 20px 5px rgba(255, 0, 0, 0.5); }`}</style>
            {/* Status Bars */}
             <Card className="flex-shrink-0 flex flex-row flex-wrap items-center justify-around gap-x-8 gap-y-4 text-center">
                 <div className="flex-1 min-w-[150px]">
                    <p className="text-sm text-brand-subtle">TIME REMAINING</p>
                    <p className={`text-2xl lg:text-4xl font-bold ${totalTimeLeft < 60 ? 'text-red-500 animate-pulse' : 'text-brand-accent'}`}>{formatTime(totalTimeLeft)}</p>
                </div>
                 <div className="flex-1 min-w-[150px]">
                    <p className="text-sm text-brand-subtle">ATTACKER MOVE IN</p>
                    <p className="text-2xl lg:text-4xl font-bold text-brand-light">{isGameOver ? '--:--' : formatTime(nextEventTimeLeft)}</p>
                </div>
                <div className="flex-1 min-w-[200px]">
                     <p className="text-sm text-brand-subtle">ACTION POINTS (AP)</p>
                     <div className="flex items-center gap-2 mt-1">
                        <div className="w-full bg-brand-primary rounded-full h-6 border border-brand-subtle/20">
                            <div className="bg-blue-500 h-full rounded-full transition-all duration-500" style={{ width: `${apPercentage}%` }}></div>
                        </div>
                        <span className="font-mono text-brand-light text-base">{actionPoints}/{content.maxActionPoints}</span>
                    </div>
                </div>
                 <div className="flex-1 min-w-[200px]">
                     <p className="text-sm text-brand-subtle">THREAT LEVEL</p>
                     <div className="flex items-center gap-2 mt-1">
                        <div className="w-full bg-brand-primary rounded-full h-6 border border-brand-subtle/20">
                            <div className={`h-full rounded-full transition-all duration-500 ${threatPercentage > 75 ? 'bg-red-600' : threatPercentage > 40 ? 'bg-yellow-500' : 'bg-green-600'}`} style={{ width: `${threatPercentage}%` }}></div>
                        </div>
                        <span className="font-mono text-brand-light text-base">{threatLevel}/{content.maxThreatLevel}</span>
                    </div>
                </div>
            </Card>

            <div className="flex-grow grid md:grid-cols-3 gap-4 min-h-0">
                <div className="md:col-span-2 flex flex-col gap-4 min-h-0">
                    <Card className="flex-grow flex flex-col p-2 min-h-0">
                        <h2 className="text-lg text-center text-brand-accent p-2 flex-shrink-0 font-display">LIVE EVENT LOG</h2>
                        <div ref={logRef} className="bg-black/50 flex-grow p-2 rounded overflow-y-auto text-xs sm:text-sm">
                            {eventLog.map((line, i) => (
                                <p key={i} className={`whitespace-pre-wrap ${getLogLineColor(line)}`}>{line}</p>
                            ))}
                        </div>
                    </Card>
                    <Card className="flex-shrink-0 flex flex-col p-2 max-h-[40%]">
                        <h2 className="text-lg text-center text-yellow-400 p-2 flex items-center justify-center gap-2 font-display">
                            <Icon name="alert" className="w-5 h-5" /> ACTIVE THREATS
                        </h2>
                        <div className="overflow-y-auto p-2">
                            {Array.from(activeThreats).map(eventId => {
                                const event = content.events.find(e => e.id === eventId);
                                if (!event) return null;
                                return (
                                    <div key={eventId} className={`p-2 rounded mb-2 border ${event.isCritical ? 'bg-red-900/50 border-red-500/50' : 'bg-yellow-900/50 border-yellow-500/50'}`}>
                                        <p className="font-bold">{event.description}</p>
                                        <p className="text-sm text-gray-400">Evidence: {event.evidence.type}({event.evidence.value})</p>
                                    </div>
                                )
                            })}
                            {activeThreats.size === 0 && !isGameOver && <p className="text-center text-gray-500">No active threats detected. Systems clear.</p>}
                             {isGameOver && <p className="text-center text-gray-500">Simulation ended.</p>}
                        </div>
                    </Card>
                </div>

                <div className="md:col-span-1 flex flex-col gap-4 min-h-0">
                    <Card className="flex-grow flex flex-col">
                        <h2 className="text-lg text-center text-brand-accent mb-4 font-display">REMEDIATION ACTIONS</h2>
                        <div className="space-y-2 overflow-y-auto pr-2">
                            {content.remediationActions.map((action) => {
                                const isRemediated = remediatedThreats.has(action.counterMeasuresEventId);
                                const canAfford = actionPoints >= action.actionPointCost;
                                return (
                                    <Button
                                        key={action.id}
                                        variant={isRemediated ? 'success' : 'secondary'}
                                        onClick={() => handleAction(action)}
                                        disabled={isRemediated || isGameOver || !canAfford}
                                        className="w-full text-left justify-between !text-sm"
                                        title={!canAfford ? `Requires ${action.actionPointCost} AP` : ''}
                                    >
                                    <span className="flex-1 mr-2">{action.description}</span>
                                    <span className={`font-bold ml-2 px-2 py-0.5 rounded ${!canAfford && !isRemediated ? 'bg-red-500/50' : isRemediated ? 'bg-white/20' : 'bg-blue-500/50'}`}>
                                        {action.actionPointCost} AP
                                    </span>
                                    </Button>
                                )
                            })}
                        </div>
                        {isGameOver && (
                            <div className="mt-auto pt-4 border-t border-brand-subtle/20">
                                {gameState === 'won' && <Button onClick={() => handleComplete(true)} variant="primary" className="w-full">Mission Complete</Button>}
                                {gameState?.startsWith('lost') && <Button onClick={() => handleComplete(false)} variant="danger" className="w-full">Mission Failed</Button>}
                            </div>
                        )}
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default IncidentResponseSimulation;
