import React, { useRef, useEffect, useState } from 'react';
import { askCyberSecurityQuestion } from '../../services/geminiService';
import Button from './Button';

export interface Message {
    role: 'user' | 'assistant';
    content: string;
}

interface CyberChatbotProps {
    chatHistory: Message[];
    onMessage: (message: Message) => void;
    input: string;
    setInput: (value: string) => void;
}

export default function CyberChatbot({ chatHistory, onMessage, input, setInput }: CyberChatbotProps) {
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const prevMessageCount = useRef(chatHistory.length);

    // Scroll to bottom only when a new message is added
    useEffect(() => {
        if (chatHistory.length > prevMessageCount.current) {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
        prevMessageCount.current = chatHistory.length;
    }, [chatHistory]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage = input.trim();
        setInput('');
        const newUserMessage: Message = { role: 'user', content: userMessage };
        onMessage(newUserMessage);
        setIsLoading(true);

        try {
            const response = await askCyberSecurityQuestion(userMessage);
            const assistantMessage: Message = { role: 'assistant', content: response };
            onMessage(assistantMessage);
        } catch (error) {
            console.error('Error getting response:', error);
            const errorMessage: Message = {
                role: 'assistant',
                content: 'Sorry, I encountered an error. Please try again.'
            };
            onMessage(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-[600px] w-full bg-brand-secondary rounded-lg shadow-lg border border-brand-subtle/20">
            <div className="flex-none p-4 border-b border-brand-subtle/20">
                <h2 className="text-xl font-semibold text-brand-light font-display">
                    Cybersecurity Assistant
                </h2>
                <p className="text-sm text-brand-subtle font-mono">
                    Ask me anything about cybersecurity!
                </p>
            </div>

            <div className="flex-grow overflow-y-auto p-4 space-y-4 bg-brand-primary/30">
                {chatHistory.length === 0 && (
                    <div className="flex items-center justify-center h-full">
                        <p className="text-brand-subtle text-center">Start a conversation by typing a question below.</p>
                    </div>
                )}
                {chatHistory.map((message, index) => (
                    <div
                        key={index}
                        className={`flex ${
                            message.role === 'user' ? 'justify-end' : 'justify-start'
                        }`}
                    >
                        <div
                            className={`max-w-[80%] rounded-lg px-4 py-2 ${
                                message.role === 'user'
                                    ? 'bg-brand-accent text-brand-light'
                                    : 'bg-brand-secondary border border-brand-subtle/20 text-brand-light'
                            }`}
                        >
                            <p className="whitespace-pre-wrap">{message.content}</p>
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="bg-brand-secondary border border-brand-subtle/20 rounded-lg px-4 py-2 text-brand-subtle animate-pulse">
                            Thinking...
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSubmit} className="flex-none p-4 border-t border-brand-subtle/20 bg-brand-secondary">
                <div className="flex space-x-4">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask a cybersecurity question..."
                        className="flex-grow px-4 py-2 border border-brand-subtle/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-accent bg-brand-primary text-brand-light placeholder-brand-subtle"
                        disabled={isLoading}
                    />
                    <Button
                        type="submit"
                        disabled={isLoading || !input.trim()}
                        className="px-6 py-2"
                    >
                        Send
                    </Button>
                </div>
            </form>
        </div>
    );
}