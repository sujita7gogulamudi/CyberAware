

import React from 'react';
import { ScenarioResult } from '../../types';
import Button from './Button';
import Card from './Card';
import { Icon } from './Icon';

interface DebriefProps {
    result: ScenarioResult;
    onNext: () => void;
}

const Debrief: React.FC<DebriefProps> = ({ result, onNext }) => {
    const { scenario, isCorrect } = result;

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-2xl max-h-[90vh] flex flex-col">
                <header className="text-center pb-4 border-b border-brand-subtle/20">
                    {isCorrect ? (
                        <div className="flex flex-col items-center text-green-400">
                             <Icon name="check" className="w-16 h-16 mb-2" />
                             <h1 className="text-3xl font-bold font-display text-glow">Analysis Correct</h1>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center text-red-400">
                            <Icon name="close" className="w-16 h-16 mb-2" />
                            <h1 className="text-3xl font-bold font-display text-glow">Analysis Incorrect</h1>
                        </div>
                    )}
                </header>

                <div className="py-4 overflow-y-auto flex-grow">
                    <h2 className="text-xl font-bold text-brand-accent mb-3 font-display">Threat Explanation</h2>
                    <p className="text-brand-subtle mb-6 prose prose-invert max-w-none">{scenario.analysis.explanation}</p>
                    
                    {scenario.redFlags.length > 0 && (
                         <div>
                            <h2 className="text-xl font-bold text-brand-accent mb-3 font-display">Key Red Flags</h2>
                            <ul className="space-y-2">
                                {scenario.redFlags.map(flag => (
                                    <li key={flag.id} className="flex items-start gap-3">
                                        <Icon name="flag" className="w-5 h-5 text-yellow-400 mt-1 flex-shrink-0" />
                                        <span className="text-brand-light">{flag.description}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>

                <footer className="pt-4 border-t border-brand-subtle/20 text-center">
                     <Button onClick={onNext} variant="primary" className="w-full sm:w-auto">
                        Continue
                    </Button>
                </footer>
            </Card>
        </div>
    );
};

export default Debrief;
