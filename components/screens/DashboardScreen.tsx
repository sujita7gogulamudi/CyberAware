import React, { useState, useMemo, useEffect, useRef } from 'react';
import { UserStats, SimulationType } from '../../types';
import Card from '../ui/Card';
import { trainingPersistenceService } from '../../services/trainingPersistenceService';
import Button from '../ui/Button';
import { Icon } from '../ui/Icon';
import AnalyticsCharts from '../ui/AnalyticsCharts';
import CyberChatbot, { Message } from '../ui/CyberChatbot';

interface DashboardScreenProps {
    stats: UserStats;
    onBack: () => void;
}

const StatCard: React.FC<{ icon: any; title: string; value: React.ReactNode; colorClass?: string; glowClass?: string; }> = ({ icon, title, value, colorClass = 'text-brand-light', glowClass = '' }) => (
    <Card className="text-center flex flex-col items-center justify-center p-4 transition-transform duration-300 hover:scale-105">
        <Icon name={icon} className="w-10 h-10 text-brand-accent mb-3" />
        <p className={`text-3xl md:text-4xl font-bold ${colorClass} ${glowClass}`}>{value}</p>
        <p className="text-brand-subtle">{title}</p>
    </Card>
);

const typeLabels: Record<string, string> = {
    [SimulationType.BITB]: 'BitB',
    [SimulationType.INCIDENT_RESPONSE]: 'Incident Resp.',
    [SimulationType.EMAIL]: 'Email',
    [SimulationType.SMS]: 'SMS',
    [SimulationType.QR]: 'QR',
    [SimulationType.SOCIAL]: 'Social',
    [SimulationType.CHAT_SCAM]: 'Chat',
    [SimulationType.MITM]: 'MitM',
    [SimulationType.RANSOMWARE]: 'Ransomware',
};

const DashboardScreen: React.FC<DashboardScreenProps> = ({ stats: initialStats, onBack }) => {
    const [stats, setStats] = useState<UserStats | null>(null);
    const [selectedFilter, setSelectedFilter] = useState<SimulationType | 'ALL'>('ALL');
    const [loading, setLoading] = useState(true);
    const [chatHistory, setChatHistory] = useState<Message[]>([]);
    const [chatInput, setChatInput] = useState('');
    const scrollPositionRef = useRef(0);

    // Restore scroll position
    useEffect(() => {
        const handleScroll = () => {
            scrollPositionRef.current = window.scrollY;
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Persist chat history and input in localStorage
    useEffect(() => {
        try {
            const savedHistory = localStorage.getItem('chatHistory');
            if (savedHistory) setChatHistory(JSON.parse(savedHistory));
            const savedInput = localStorage.getItem('chatInput');
            // Only set chatInput if savedInput is a valid string and not a JSON-stringified value
            if (savedInput && savedInput !== '""' && !savedInput.startsWith('"\\')) {
                setChatInput(savedInput);
            } else {
                // Clear corrupted localStorage data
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

    // Load stats on mount
    useEffect(() => {
        const loadStats = async () => {
            try {
                setLoading(true);
                const dashboardStats = await trainingPersistenceService.getDashboardStats();
                setStats(prevStats => {
                    if (JSON.stringify(prevStats) !== JSON.stringify(dashboardStats)) {
                        window.scrollTo(0, scrollPositionRef.current); // Restore scroll
                        return dashboardStats as UserStats;
                    }
                    return prevStats;
                });
            } catch (error) {
                console.error('Failed to load dashboard stats:', error);
                setStats(initialStats);
            } finally {
                setLoading(false);
            }
        };
        loadStats();
    }, [initialStats]);

    // Manual refresh handler
    const handleRefresh = async () => {
        try {
            setLoading(true);
            const dashboardStats = await trainingPersistenceService.getDashboardStats();
            setStats(prevStats => {
                if (JSON.stringify(prevStats) !== JSON.stringify(dashboardStats)) {
                    window.scrollTo(0, scrollPositionRef.current); // Restore scroll
                    return dashboardStats as UserStats;
                }
                return prevStats;
            });
        } catch (error) {
            console.error('Failed to load dashboard stats:', error);
            setStats(initialStats);
        } finally {
            setLoading(false);
        }
    };

    const handleChatMessage = (newMessage: Message) => {
        setChatHistory(prev => [...prev, newMessage]);
    };

    const safeStats: UserStats = stats ?? initialStats ?? {
        score: 0,
        totalScenarios: 0,
        correctScenarios: 0,
        streaks: { current: 0, max: 0 },
        performanceByType: {},
        history: []
    };

    const filterOptions = [
        { value: 'ALL', label: 'All Simulations' },
        ...Object.entries(safeStats.performanceByType)
            .filter(([_, data]) => data.total > 0)
            .sort()
            .map(([type, _]) => ({
                value: type as SimulationType,
                label: typeLabels[type as SimulationType] || type,
            }))
    ];

    const { accuracy, total, totalScore, riskLabel, riskColor, riskGlow } = useMemo(() => {
        let correct, totalScenarios, scoreToShow;
        if (selectedFilter === 'ALL') {
            correct = safeStats.correctScenarios;
            totalScenarios = safeStats.totalScenarios;
            scoreToShow = safeStats.history.reduce((sum, attempt) => sum + attempt.score, 0);
        } else {
            const performance = safeStats.performanceByType[selectedFilter];
            if (performance) {
                correct = performance.correct;
                totalScenarios = performance.total;
                scoreToShow = safeStats.history
                    .filter(attempt => attempt.vector === selectedFilter)
                    .reduce((sum, attempt) => sum + attempt.score, 0);
            } else {
                correct = 0;
                totalScenarios = 0;
                scoreToShow = 0;
            }
        }

        const accuracy = totalScenarios > 0 ? Math.round((correct / totalScenarios) * 100) : 0;
        const riskLevel = 100 - accuracy;
        
        let riskLabel: React.ReactNode = "Low Risk";
        let riskColor = "text-green-400";
        let riskGlow = "";
        
        if (totalScenarios < 5) {
            riskLabel = "Needs Data";
            riskColor = "text-brand-subtle";
        } else if (riskLevel > 40) {
            riskLabel = "High Risk";
            riskColor = "text-red-500";
        } else if (riskLevel > 15) {
            riskLabel = "Medium Risk";
            riskColor = "text-yellow-400";
            riskGlow = "[text-shadow:0_0_12px_theme(colors.yellow.400)]";
        }
        
        return { 
            accuracy, 
            total: totalScenarios, 
            totalScore: scoreToShow,
            riskLabel, 
            riskColor, 
            riskGlow 
        };
    }, [selectedFilter, safeStats]);

    if (loading) {
        return (
            <div className="w-full max-w-2xl mx-auto text-center">
                <Card>
                    <div className="animate-pulse">
                        <div className="h-16 w-16 bg-brand-accent/20 rounded-full mx-auto mb-4"></div>
                        <div className="h-8 w-48 bg-brand-accent/20 rounded mx-auto mb-2"></div>
                        <div className="h-4 w-64 bg-brand-accent/10 rounded mx-auto mb-6"></div>
                    </div>
                </Card>
            </div>
        );
    }
    
    if (!safeStats.history || safeStats.history.length === 0) {
        return (
            <div className="w-full max-w-2xl mx-auto text-center animate-fade-in-down">
                <Card>
                    <Icon name="chart-bar" className="w-16 h-16 text-brand-accent mx-auto mb-4" />
                    <h1 className="text-3xl font-bold text-brand-light mb-2 font-display">Analytics Unavailable</h1>
                    <p className="text-lg text-brand-subtle mb-6">Complete some challenges to see your performance analytics.</p>
                    <Button onClick={onBack} variant="secondary">Home</Button>
                </Card>
            </div>
        );
    }

    const lastAttemptTimestamp = safeStats.history.length > 0 ? safeStats.history[safeStats.history.length - 1].timestamp : null;
    const lastUpdated = lastAttemptTimestamp ? new Date(lastAttemptTimestamp).toLocaleString() : 'N/A';

    return (
        <div className="w-full min-h-screen bg-brand-primary">
            <div className="w-full max-w-7xl mx-auto p-6 pb-12">
                <header className="mb-8 relative">
                    <Button 
                        onClick={onBack} 
                        variant="secondary" 
                        className="absolute left-0 top-0 px-4 py-2"
                    >
                        Home
                    </Button>
                    <div className="text-center">
                        <div className="flex justify-center items-center gap-4 mb-4">
                            <Icon name="dashboard" className="w-12 h-12 text-brand-accent" />
                            <h1 className="text-5xl font-bold text-brand-light tracking-tight font-display text-glow">Performance Dashboard</h1>
                        </div>
                        <p className="text-lg text-brand-subtle font-mono">Your progress and threat vulnerability analysis.</p>
                        <div className="flex justify-center items-center gap-2 mt-1">
                            <p className="text-sm text-brand-subtle/70 font-mono">Last Updated: {lastUpdated}</p>
                        </div>
                    </div>
                </header>

                <div className="mb-8 flex flex-col sm:flex-row justify-center items-center gap-4">
                    <label htmlFor="analyticsFilter" className="text-brand-subtle font-mono">Filter by:</label>
                    <div className="relative">
                        <select
                            id="analyticsFilter"
                            value={selectedFilter}
                            onChange={(e) => setSelectedFilter(e.target.value as SimulationType | 'ALL')}
                            className="bg-brand-secondary border border-brand-accent/30 rounded-md py-2 pl-4 pr-10 text-brand-light font-mono focus:ring-2 focus:ring-brand-accent focus:outline-none appearance-none"
                        >
                            {filterOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                        </select>
                        <Icon name="arrow-right" className="w-5 h-5 text-brand-subtle absolute right-3 top-1/2 -translate-y-1/2 rotate-90 pointer-events-none" />
                    </div>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
                    <StatCard icon="trophy" title="Total Score" value={totalScore.toLocaleString()} />
                    <StatCard icon="target" title={selectedFilter === 'ALL' ? "Overall Accuracy" : `${typeLabels[selectedFilter]} Accuracy`} value={`${accuracy}%`} />
                    <StatCard icon="shield" title="Challenges Completed" value={total} />
                    <StatCard icon="alert" title="Predicted Risk Level" value={riskLabel} colorClass={riskColor} glowClass={riskGlow} />
                </div>

                <AnalyticsCharts stats={safeStats} filter={selectedFilter} />

                <div className="mt-12 mb-8">
                    <h2 className="text-3xl font-bold text-brand-light mb-6 font-display text-center">Cybersecurity Assistant</h2>
                    <CyberChatbot
                        chatHistory={chatHistory}
                        onMessage={handleChatMessage}
                        input={chatInput}
                        setInput={setChatInput}
                    />
                </div>
                
                <div className="text-center mt-12">
                    <Button onClick={handleRefresh} variant="secondary">
                        Refresh Stats
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default DashboardScreen;