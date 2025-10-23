
import React, { useState, useMemo } from 'react';
import { UserStats, SimulationType } from '../../types';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { Icon } from '../ui/Icon';
import AnalyticsCharts from '../ui/AnalyticsCharts';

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


const DashboardScreen: React.FC<DashboardScreenProps> = ({ stats, onBack }) => {
    const [selectedFilter, setSelectedFilter] = useState<SimulationType | 'ALL'>('ALL');

    if (!stats.history || stats.history.length === 0) {
        return (
            <div className="w-full max-w-2xl mx-auto text-center animate-fade-in-down">
                <Card>
                    <Icon name="chart-bar" className="w-16 h-16 text-brand-accent mx-auto mb-4" />
                    <h1 className="text-3xl font-bold text-brand-light mb-2 font-display">Analytics Unavailable</h1>
                    <p className="text-lg text-brand-subtle mb-6">Complete some challenges to see your performance analytics.</p>
                    <Button onClick={onBack} variant="secondary">Back to Home</Button>
                </Card>
            </div>
        );
    }
    
    const filterOptions = [
        { value: 'ALL', label: 'All Simulations' },
        ...Object.keys(stats.performanceByType)
            .sort()
            .map(type => ({
                value: type as SimulationType,
                label: typeLabels[type as SimulationType] || type,
            }))
    ];

    const { accuracy, total, riskLabel, riskColor, riskGlow } = useMemo(() => {
        let correct, totalScenarios;
        if (selectedFilter === 'ALL' || !stats.performanceByType[selectedFilter]) {
            correct = stats.correctScenarios;
            totalScenarios = stats.totalScenarios;
        } else {
            const performance = stats.performanceByType[selectedFilter]!;
            correct = performance.correct;
            totalScenarios = performance.total;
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
        
        return { accuracy, total: totalScenarios, riskLabel, riskColor, riskGlow };

    }, [selectedFilter, stats]);

    const lastAttemptTimestamp = stats.history.length > 0 ? stats.history[stats.history.length - 1].timestamp : null;
    const lastUpdated = lastAttemptTimestamp ? new Date(lastAttemptTimestamp).toLocaleString() : 'N/A';

    return (
        <div className="w-full max-w-6xl mx-auto animate-fade-in-down p-4">
            <header className="text-center mb-6">
                <div className="flex justify-center items-center gap-4 mb-2">
                     <Icon name="dashboard" className="w-12 h-12 text-brand-accent" />
                     <h1 className="text-5xl font-bold text-brand-light tracking-tight font-display text-glow">Performance Dashboard</h1>
                </div>
                <p className="text-lg text-brand-subtle font-mono">Your progress and threat vulnerability analysis.</p>
                <p className="text-sm text-brand-subtle/70 font-mono mt-1">Last Updated: {lastUpdated}</p>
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
                 <StatCard icon="trophy" title="Total Score" value={stats.score.toLocaleString()} />
                 <StatCard icon="target" title={selectedFilter === 'ALL' ? "Overall Accuracy" : `${typeLabels[selectedFilter]} Accuracy`} value={`${accuracy}%`} />
                 <StatCard icon="shield" title="Challenges Completed" value={total} />
                 <StatCard icon="alert" title="Predicted Risk Level" value={riskLabel} colorClass={riskColor} glowClass={riskGlow} />
            </div>

            <AnalyticsCharts stats={stats} filter={selectedFilter} />
            
            <div className="text-center mt-12">
                <Button onClick={onBack} variant="secondary">Back to Home</Button>
            </div>
        </div>
    );
};

export default DashboardScreen;
