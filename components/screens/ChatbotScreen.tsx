import React, { useState, useEffect } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { Icon } from '../ui/Icon';
import CyberChatbot, { Message } from '../ui/CyberChatbot';

interface ChatbotScreenProps {
    onBack: () => void;
}

const ChatbotScreen: React.FC<ChatbotScreenProps> = ({ onBack }) => {
    const [chatHistory, setChatHistory] = useState<Message[]>([]);
    const [chatInput, setChatInput] = useState('');

    useEffect(() => {
        try {
            const savedHistory = localStorage.getItem('chatHistory');
            if (savedHistory) setChatHistory(JSON.parse(savedHistory));
            const savedInput = localStorage.getItem('chatInput');
            if (savedInput && savedInput !== '""' && !savedInput.startsWith('"\\')) {
                setChatInput(savedInput);
            } else {
                localStorage.setItem('chatInput', '');
                setChatInput('');
            }
        } catch (error) {
            console.error('Failed to load chat data from localStorage:', error);
            localStorage.setItem('chatInput', '');
            setChatInput('');
        }
    }, []);

    useEffect(() => {
        localStorage.setItem('chatHistory', JSON.stringify(chatHistory));
    }, [chatHistory]);

    useEffect(() => {
        localStorage.setItem('chatInput', chatInput);
    }, [chatInput]);

    const handleChatMessage = (newMessage: Message) => {
        setChatHistory(prev => [...prev, newMessage]);
    };

    const handleClearChat = () => {
        if (confirm('Are you sure you want to clear the chat history?')) {
            setChatHistory([]);
            localStorage.removeItem('chatHistory');
        }
    };

    return (
        <div className="w-full min-h-screen bg-brand-primary">
            <div className="absolute left-5 top-5">
                <Button
                    onClick={onBack}
                    variant="secondary"
                    className="px-4 py-2"
                >
                    Home
                </Button>
            </div>
            <div className="w-full max-w-7xl mx-auto p-6">
                <header className="mb-8 relative">
                    <div className="text-center">
                        <div className="flex justify-center items-center gap-4 mb-4">
                            <Icon name="chat-bubble" className="w-12 h-12 text-brand-accent" />
                            <h1 className="text-5xl font-bold text-brand-light tracking-tight font-display text-glow">Cybersecurity Assistant</h1>
                        </div>
                        <p className="text-lg text-brand-subtle font-mono">Ask me anything about cybersecurity, threats, and best practices.</p>
                    </div>
                </header>

                <div className="max-w-5xl mx-auto">
                    <Card className="p-6">
                        <CyberChatbot
                            chatHistory={chatHistory}
                            onMessage={handleChatMessage}
                            input={chatInput}
                            setInput={setChatInput}
                        />
                    </Card>

                    {chatHistory.length > 0 && (
                        <div className="text-center mt-6">
                            <Button onClick={handleClearChat} variant="danger">
                                Clear Chat History
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ChatbotScreen;
