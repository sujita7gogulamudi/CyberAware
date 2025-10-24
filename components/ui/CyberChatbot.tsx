import React, { useRef, useEffect, useState } from 'react';
import { askCyberSecurityQuestion } from '../../services/geminiService';
import Button from './Button';

interface Message {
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
        <div className="flex flex-col h-[600px] w-full max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg">
            <div className="flex-none p-4 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
                    CyberSecurity Assistant
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                    Ask me anything about cybersecurity!
                </p>
            </div>

            <div className="flex-grow overflow-y-auto p-4 space-y-4">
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
                                    ? 'bg-blue-500 text-white'
                                    : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white'
                            }`}
                        >
                            {message.content}
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="bg-gray-100 dark:bg-gray-700 rounded-lg px-4 py-2">
                            Thinking...
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSubmit} className="flex-none p-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex space-x-4">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask a cybersecurity question..."
                        className="flex-grow px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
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