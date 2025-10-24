
import React from 'react';
import { SmsContent, RedFlag } from '../../types';
import Card from '../ui/Card';
import InteractiveBody from './InteractiveBody';
import { Icon } from '../ui/Icon';
import { getFlagClasses } from './simulationUtils';

interface SmsSimulationProps {
    content: SmsContent;
    redFlags: RedFlag[];
    selectedFlagIds: string[];
    onToggleFlag: (id: string) => void;
    isSubmitted: boolean;
}

const SmsSimulation: React.FC<SmsSimulationProps> = ({ content, redFlags, selectedFlagIds, onToggleFlag, isSubmitted }) => {
    const allFlagIds = redFlags.map(f => f.id);
    return (
        <Card className="w-full h-full bg-brand-primary p-0 border-0 shadow-none flex items-center justify-center">
            <div className="w-full max-w-sm">
                <div className="bg-brand-secondary p-2 rounded-t-lg text-center text-sm font-mono text-brand-subtle">{content.time}</div>
                <div className="p-4 bg-brand-secondary h-[600px] flex flex-col">
                    <div
                        data-flag-id="sender-id"
                        onClick={() => !isSubmitted && onToggleFlag('sender-id')}
                        className={`flex items-center gap-3 mb-4 p-2 border-b border-brand-subtle/20 rounded ${getFlagClasses('sender-id', selectedFlagIds, allFlagIds, isSubmitted)}`}
                    >
                        <Icon name="user" className="w-6 h-6 text-brand-subtle" />
                        <h2 className="text-lg font-bold text-brand-light">{content.sender}</h2>
                    </div>
                    <div className="flex-grow p-2 space-y-4">
                        <div className="flex">
                            <div className="bg-brand-subtle/20 text-brand-light p-3 rounded-lg max-w-xs">
                               <InteractiveBody
                                    body={content.body}
                                    onToggleFlag={onToggleFlag}
                                    selectedFlagIds={selectedFlagIds}
                                    redFlags={redFlags}
                                    isSubmitted={isSubmitted}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Card>
    );
};

export default SmsSimulation;