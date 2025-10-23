import React from 'react';
import { EmailContent, RedFlag } from '../../types';
import Card from '../ui/Card';
import InteractiveBody from './InteractiveBody';
import { getFlagClasses } from './simulationUtils';

interface EmailSimulationProps {
    content: EmailContent;
    redFlags: RedFlag[];
    selectedFlagIds: string[];
    onToggleFlag: (id: string) => void;
    isSubmitted: boolean;
}

const EmailSimulation: React.FC<EmailSimulationProps> = ({ content, redFlags, selectedFlagIds, onToggleFlag, isSubmitted }) => {
    const allFlagIds = redFlags.map(f => f.id);

    return (
        <Card className="flex flex-col h-full p-0">
            <header className="p-4 border-b border-brand-subtle/20">
                <h2 
                    data-flag-id="subject-line"
                    onClick={() => !isSubmitted && onToggleFlag('subject-line')}
                    className={`p-1 rounded ${getFlagClasses('subject-line', selectedFlagIds, allFlagIds, isSubmitted)}`}
                >
                    {content.subject}
                </h2>
                <div 
                    data-flag-id="sender-address"
                    onClick={() => !isSubmitted && onToggleFlag('sender-address')}
                    className={`flex items-center gap-3 mt-2 text-sm text-brand-subtle p-1 rounded ${getFlagClasses('sender-address', selectedFlagIds, allFlagIds, isSubmitted)}`}
                >
                    <div className="w-8 h-8 rounded-full bg-brand-accent/50 flex items-center justify-center font-bold text-brand-light">
                        {content.sender.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <p className="font-semibold text-brand-light">{content.sender.split('@')[0]}</p>
                        <p>&lt;{content.sender}&gt;</p>
                    </div>
                    <span className="ml-auto">{content.time}</span>
                </div>
            </header>
            <div className="p-4 flex-grow overflow-y-auto">
                <InteractiveBody 
                    body={content.body} 
                    onToggleFlag={onToggleFlag}
                    selectedFlagIds={selectedFlagIds}
                    redFlags={redFlags}
                    isSubmitted={isSubmitted}
                />
            </div>
        </Card>
    );
};

export default EmailSimulation;
