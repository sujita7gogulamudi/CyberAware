

import React, { useState } from 'react';
import { SimulationType, Difficulty, SimulationSettings } from '../../types';
import Button from '../ui/Button';
import Card from '../ui/Card';
import { Icon } from '../ui/Icon';

import { useAuth } from '../../contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import { homedir } from 'node:os';

interface HomeScreenProps {
    onStart: (settings: SimulationSettings) => void;
    onShowDashboard: () => void;
    onShowThreatIntel: () => void;
    onShowChatbot?: () => void;
}

const simulationOptions = [
    { type: SimulationType.MULTIPLAYER, label: 'Multiplayer', icon: 'users' as const, isFeatured: true, tag: 'New' },
    { type: SimulationType.BITB, label: 'Browser-in-the-Browser', icon: 'browser-window' as const, isFeatured: false, tag: 'Expert' },
    { type: SimulationType.INCIDENT_RESPONSE, label: 'Live Incident Response', icon: 'terminal' as const, tag: 'Advanced' },
    { type: SimulationType.EMAIL, label: 'Email Phishing', icon: 'email' as const },
    { type: SimulationType.CHAT_SCAM, label: 'SMISHING', icon: 'sms' as const },
    { type: SimulationType.MITM, label: 'Man-in-the-Middle', icon: 'wifi' as const },
    { type: SimulationType.QR, label: 'QR Code (Quishing)', icon: 'qr' as const },

];

const HomeScreen: React.FC<HomeScreenProps> = ({ onStart, onShowDashboard, onShowThreatIntel, onShowChatbot }) => {
    const [selectedType, setSelectedType] = useState<SimulationType>(SimulationType.MULTIPLAYER);
    const { logout } = useAuth();

    const handleStart = () => {
        onStart({ type: selectedType, difficulty: Difficulty.ADVANCED });
    };

    return (
        <div className="w-full max-w-4xl mx-auto">
            <div className="absolute left-5 top-5">
                <Button
                    onClick={() => { window.location.reload(); }}
                    variant="secondary"
                    className="px-4 py-2"
                >
                    Home
                </Button>
            </div>
            <div className="absolute right-20 top-5">
                <Button onClick={logout} variant="secondary" className="px-3 py-1">
                    Logout
                </Button>
            </div>
            <header className="text-center mb-10 relative">
                
                <div className="flex justify-center items-center gap-4 mb-2">
                    <Icon name="shield" className="w-12 h-12 text-brand-accent" />
                    <h1 className="text-5xl font-bold text-brand-light tracking-tight font-display text-glow">CyberAware</h1>
                </div>
                <p className="text-lg text-brand-subtle font-mono">Welcome, Analyst. Your mission is to investigate potential threats.</p>
            </header>

            <Card className="w-full">
                <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold text-brand-accent mb-2 font-display flex items-center justify-center gap-3 text-glow"><Icon name="target" className="w-6 h-6" />Select Your Assignment</h2>
                    <p className="text-brand-subtle">Choose an attack vector to begin your investigation.</p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4 mb-8">
                    {simulationOptions.map(option => (
                        <button
                            key={option.type}
                            onClick={() => setSelectedType(option.type)}
                            className={`p-4 border-2 rounded-lg flex flex-col items-center justify-center space-y-2 transition-all duration-300 transform hover:scale-105 ${selectedType === option.type ? 'border-brand-accent bg-brand-accent/10 shadow-glow' : 'border-brand-subtle/30 hover:bg-brand-subtle/10'
                                } ${option.isFeatured ? 'md:col-span-2' : ''}`}
                        >
                            <Icon name={option.icon} className={`w-10 h-10 ${selectedType === option.type ? 'text-brand-accent' : 'text-brand-subtle'}`} />
                            <span className={`font-semibold text-center text-sm ${selectedType === option.type ? 'text-brand-light' : 'text-brand-subtle'}`}>{option.label}</span>
                            {(option as any).tag && <span className="text-xs font-mono text-yellow-400">{(option as any).tag}</span>}
                        </button>
                    ))}
                </div>

                <div className="flex flex-col md:flex-row items-center justify-center gap-4">
                    <Button onClick={handleStart} className="w-full md:w-auto flex items-center justify-center gap-2">
                        <span>Start Investigation</span>
                        <Icon name="arrow-right" className="w-5 h-5" />
                    </Button>
                    <Button onClick={onShowDashboard} variant="secondary" className="w-full md:w-auto flex items-center justify-center gap-2">
                        <Icon name="dashboard" className="w-5 h-5" />
                        <span>My Dashboard</span>
                    </Button>
                    <Button onClick={onShowThreatIntel} variant="secondary" className="w-full md:w-auto flex items-center justify-center gap-2">
                        <Icon name="brain" className="w-5 h-5" />
                        <span>Threat Intel Hub</span>
                    </Button>
                    {onShowChatbot && (
                        <Button onClick={onShowChatbot} variant="secondary" className="w-full md:w-auto flex items-center justify-center gap-2">
                            <Icon name="chat-bubble" className="w-5 h-5" />
                            <span>AI Assistant</span>
                        </Button>
                    )}
                </div>
            </Card>
        </div>
    );
};

export default HomeScreen;
