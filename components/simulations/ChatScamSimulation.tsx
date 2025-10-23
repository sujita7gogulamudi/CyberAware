
import React from 'react';
import { ChatScamContent, RedFlag } from '../../types';
import Card from '../ui/Card';
import InteractiveBody from './InteractiveBody';
import { Icon } from '../ui/Icon';

interface ChatScamSimulationProps {
    content: ChatScamContent;
    redFlags: RedFlag[];
    selectedFlagIds: string[];
    onToggleFlag: (id: string) => void;
    isSubmitted: boolean;
}

const ChatScamSimulation: React.FC<ChatScamSimulationProps> = ({ content, redFlags, selectedFlagIds, onToggleFlag, isSubmitted }) => {
    return (
        <Card className="w-full max-w-lg mx-auto bg-brand-primary p-0 h-full flex flex-col">
            <header className="p-3 bg-brand-secondary rounded-t-lg flex items-center gap-3 border-b border-brand-subtle/20">
                 <div className="w-10 h-10 rounded-full bg-brand-accent/50 flex items-center justify-center flex-shrink-0">
                    <Icon name="chat-bubble" className="w-6 h-6 text-brand-light" />
                </div>
                <div>
                    <h2 className="font-bold text-brand-light">{content.persona}</h2>
                    <p className="text-xs text-green-400">Online</p>
                </div>
            </header>
            <div className="flex-grow p-4 space-y-4 overflow-y-auto">
                {content.messages.map((message, index) => (
                    <div key={index} className={`flex ${message.author === 'bot' ? 'justify-start' : 'justify-end'}`}>
                        <div className={`p-3 rounded-lg max-w-sm ${message.author === 'bot' ? 'bg-brand-subtle/20 text-brand-light' : 'bg-blue-600 text-white'}`}>
                           <InteractiveBody 
                                body={message.text}
                                onToggleFlag={onToggleFlag}
                                selectedFlagIds={selectedFlagIds}
                                redFlags={redFlags}
                                isSubmitted={isSubmitted}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </Card>
    );
};

export default ChatScamSimulation;