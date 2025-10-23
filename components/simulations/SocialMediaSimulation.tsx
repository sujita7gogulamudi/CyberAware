import React from 'react';
import { SocialMediaContent, RedFlag } from '../../types';
import Card from '../ui/Card';
import InteractiveBody from './InteractiveBody';
import { Icon } from '../ui/Icon';
import { getFlagClasses } from './simulationUtils';

interface SocialMediaSimulationProps {
    content: SocialMediaContent;
    redFlags: RedFlag[];
    selectedFlagIds: string[];
    onToggleFlag: (id: string) => void;
    isSubmitted: boolean;
}

const SocialMediaSimulation: React.FC<SocialMediaSimulationProps> = ({ content, redFlags, selectedFlagIds, onToggleFlag, isSubmitted }) => {
    const allFlagIds = redFlags.map(f => f.id);

    return (
        <Card className="max-w-xl mx-auto p-0">
            <header 
                data-flag-id="user-profile"
                onClick={() => !isSubmitted && onToggleFlag('user-profile')}
                className={`flex items-center gap-3 p-4 rounded-t-lg ${getFlagClasses('user-profile', selectedFlagIds, allFlagIds, isSubmitted)}`}
            >
                <div className="w-12 h-12 rounded-full bg-brand-subtle flex items-center justify-center flex-shrink-0">
                    <Icon name="user" className="w-8 h-8 text-brand-light" />
                </div>
                <div>
                    <h3 className="font-bold text-brand-light">{content.username}</h3>
                    <p className="text-sm text-brand-subtle">{content.platform} &middot; {content.timestamp}</p>
                </div>
            </header>
            <div className="px-4 pb-4">
                 <InteractiveBody 
                    body={content.postBody}
                    onToggleFlag={onToggleFlag}
                    selectedFlagIds={selectedFlagIds}
                    redFlags={redFlags}
                    isSubmitted={isSubmitted}
                 />
            </div>
        </Card>
    );
};

export default SocialMediaSimulation;
