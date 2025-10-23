
import React, { useState, useEffect, useRef } from 'react';
import { MitmContent, ScenarioResult, SimulationScenario } from '../../types';
import { Icon } from '../ui/Icon';
import Button from '../ui/Button';

interface MitmSimulationProps {
    scenario: SimulationScenario;
    content: MitmContent;
    onComplete: (result: ScenarioResult) => void;
}

type MitmStep = 'initial' | 'scanned' | 'setup_complete' | 'spoof_active' | 'capturing' | 'captured';

const ObjectiveItem: React.FC<{ text: string, completed: boolean }> = ({ text, completed }) => (
    <li className={`flex items-center gap-3 transition-all duration-500 ${completed ? 'text-green-400' : 'text-brand-subtle'}`}>
        <div className={`w-6 h-6 flex items-center justify-center rounded-full ${completed ? 'bg-green-500/30' : 'bg-gray-500/30'}`}>
            <Icon name={completed ? 'check' : 'close'} className={`w-4 h-4 ${completed ? 'text-green-400' : 'text-gray-400'}`} />
        </div>
        <span className={`${completed ? 'line-through opacity-70' : ''}`}>{text}</span>
    </li>
);


const MitmSimulation: React.FC<MitmSimulationProps> = ({ content, scenario, onComplete }) => {
    const [step, setStep] = useState<MitmStep>('initial');
    const [terminalHistory, setTerminalHistory] = useState<string[]>(['Welcome to Hydra C2 Framework. Type `help` for commands.']);
    const [inputValue, setInputValue] = useState('');
    const [victimAction, setVictimAction] = useState('Victim is browsing on their phone...');
    const [showVictimLogin, setShowVictimLogin] = useState(false);

    const terminalEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [terminalHistory]);

    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    const getCommandById = (id: 'scan' | 'setup' | 'spoof') => {
        return content.commands.find(c => c.id === id)!;
    }
    const getVictimActionByTrigger = (trigger: 'connect' | 'browse' | 'login') => {
        return content.victimActions.find(v => v.trigger === trigger)!;
    }

    const typeWriterEffect = (lines: string[], onComplete?: () => void) => {
        let i = 0;
        const interval = setInterval(() => {
            if (i < lines.length) {
                setTerminalHistory(prev => [...prev, lines[i]]);
                i++;
            } else {
                clearInterval(interval);
                if (onComplete) onComplete();
            }
        }, 300);
    };

    const handleCommand = (cmdStr: string) => {
        const newHistory = [...terminalHistory, `attacker@hydra:~$ ${cmdStr}`];
        setTerminalHistory(newHistory);
        setInputValue('');

        const scanCmd = getCommandById('scan');
        const setupCmd = getCommandById('setup');
        const spoofCmd = getCommandById('spoof');

        if (cmdStr.toLowerCase() === 'help') {
            const helpText = [
                "Available Commands:",
                `  ${scanCmd.command} - ${scanCmd.description}`,
                `  ${setupCmd.command} - ${setupCmd.description}`,
                `  ${spoofCmd.command} - ${spoofCmd.description}`,
            ];
            setTerminalHistory(prev => [...prev, ...helpText]);
            return;
        }

        switch (step) {
            case 'initial':
                if (cmdStr === scanCmd.command) {
                    typeWriterEffect(scanCmd.output, () => setStep('scanned'));
                } else {
                    setTerminalHistory(prev => [...prev, `Error: Invalid command. Run '${scanCmd.command}' first.`]);
                }
                break;
            case 'scanned':
                if (cmdStr === setupCmd.command) {
                    typeWriterEffect(setupCmd.output, () => {
                        setStep('setup_complete');
                        setTimeout(() => {
                            setVictimAction(getVictimActionByTrigger('connect').description);
                        }, 1000);
                    });
                } else {
                    setTerminalHistory(prev => [...prev, `Error: Invalid command. Run '${setupCmd.command}' next.`]);
                }
                break;
            case 'setup_complete':
                if (cmdStr === spoofCmd.command) {
                    typeWriterEffect(spoofCmd.output, () => {
                        setStep('spoof_active');
                        setTimeout(() => {
                            setVictimAction(getVictimActionByTrigger('browse').description);
                            setShowVictimLogin(true);
                        }, 1500);
                    });
                } else {
                    setTerminalHistory(prev => [...prev, `Error: Invalid command. Run '${spoofCmd.command}' next.`]);
                }
                break;
            default:
                 setTerminalHistory(prev => [...prev, `Command '${cmdStr}' not recognized or not available at this stage.`]);

        }
    };
    
    const handleLoginSubmit = () => {
        setStep('capturing');
        setVictimAction("Victim has submitted their credentials.");
        setShowVictimLogin(false);
        setTerminalHistory(prev => [...prev, "--- INCOMING PACKET DATA ---"]);
        const victimInfo = getVictimActionByTrigger('login').victimInfo;
        const finalLogs = content.capturedLogTemplate.map(log =>
            log.replace('{{USER}}', victimInfo.user).replace('{{PASS}}', victimInfo.pass)
        );
        typeWriterEffect(finalLogs, () => {
            setStep('captured');
             setTerminalHistory(prev => [...prev, "--- CREDENTIALS CAPTURED ---"]);
        });
    }

    const nextCommand = (): string | null => {
        if (step === 'initial') return getCommandById('scan').command;
        if (step === 'scanned') return getCommandById('setup').command;
        if (step === 'setup_complete') return getCommandById('spoof').command;
        return null;
    }

    return (
        <div className="w-full h-full bg-black text-white font-mono grid md:grid-cols-7 gap-4 p-4">
            {/* Attacker Terminal */}
            <div className="md:col-span-3 h-full bg-[#1E1E1E] rounded-lg p-4 flex flex-col border border-red-500/50 shadow-lg shadow-red-500/10">
                <h2 className="text-xl text-red-500 mb-4 animate-pulse flex items-center gap-2 font-display"><Icon name="terminal" className="w-6 h-6" />Attacker C2</h2>
                <div className="flex-grow overflow-y-auto text-sm" ref={terminalEndRef}>
                    {terminalHistory.map((line, i) => (
                        <p key={i} className={`whitespace-pre-wrap ${line?.startsWith('attacker@hydra') ? 'text-yellow-400' : 'text-green-400'}`} dangerouslySetInnerHTML={{ __html: line || '' }}></p>
                    ))}
                </div>
                {nextCommand() && (
                    <div className="mt-4 flex items-center">
                        <span className="text-yellow-400">attacker@hydra:~$</span>
                        <input
                            ref={inputRef}
                            type="text"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleCommand(inputValue)}
                            className="flex-grow bg-transparent border-none outline-none text-green-400 ml-2"
                            placeholder={`Type '${nextCommand()}' and press Enter`}
                        />
                    </div>
                )}
            </div>

            {/* Victim's Screen Feed */}
            <div className="md:col-span-2 h-full bg-[#1E1E1E] rounded-lg p-4 flex flex-col border border-blue-500/50 shadow-lg shadow-blue-500/10">
                <h2 className="text-xl text-blue-400 mb-4 flex items-center gap-2 font-display"><Icon name="user" className="w-6 h-6" />Victim Live Feed</h2>
                <div className="flex-grow bg-black/50 rounded p-4 flex flex-col items-center justify-center text-center">
                    {!showVictimLogin ? (
                        <div className="flex flex-col items-center">
                            <Icon name="wifi" className="w-16 h-16 text-brand-subtle mb-4" />
                            <p className="text-lg animate-pulse">{victimAction}</p>
                        </div>
                    ) : (
                         <div className="w-full max-w-sm bg-white text-black p-6 rounded-lg">
                            <h3 className="text-xl font-bold text-center text-blue-800 mb-2">{content.victimWebsite}</h3>
                            <p className="text-center text-gray-600 mb-6 text-sm">Please sign in.</p>
                             <div className="space-y-4">
                                <input className="border rounded w-full py-2 px-3 text-gray-700" type="text" value={getVictimActionByTrigger('login').victimInfo.user} readOnly />
                                <input className="border rounded w-full py-2 px-3 text-gray-700" type="password" value={getVictimActionByTrigger('login').victimInfo.pass} readOnly />
                                <button onClick={handleLoginSubmit} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded w-full">
                                    Sign In
                                </button>
                            </div>
                         </div>
                    )}
                </div>
            </div>

            {/* Mission Objectives */}
            <div className="md:col-span-2 h-full bg-[#1E1E1E] rounded-lg p-4 flex flex-col border border-green-500/50 shadow-lg shadow-green-500/10">
                <h2 className="text-xl text-green-400 mb-6 flex items-center gap-2 font-display"><Icon name="target" className="w-6 h-6" />Mission Objectives</h2>
                <ul className="space-y-4 flex-grow">
                    <ObjectiveItem text="Scan for vulnerable networks" completed={step !== 'initial'} />
                    <ObjectiveItem text="Deploy 'Evil Twin' AP" completed={step !== 'initial' && step !== 'scanned'} />
                    <ObjectiveItem text="Initiate DNS Spoof" completed={step === 'spoof_active' || step === 'capturing' || step === 'captured'} />
                    <ObjectiveItem text="Capture victim credentials" completed={step === 'captured'} />
                </ul>
                 {step === 'captured' && (
                    <div className="mt-auto text-center">
                        <p className="text-green-400 font-bold text-lg mb-4 animate-pulse">MISSION SUCCESSFUL</p>
                        <Button
                            variant="success"
                            className="w-full"
                            onClick={() => onComplete({
                                scenario,
                                selectedFlagIds: [],
                                isCorrect: true,
                            })}
                        >
                            Continue
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MitmSimulation;
