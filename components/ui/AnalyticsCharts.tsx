
import React, { useMemo } from 'react';
import { UserStats, SimulationType } from '../../types';
import {
    ResponsiveContainer,
    PieChart, Pie, Cell, Legend, Tooltip,
    BarChart, Bar, XAxis, YAxis, CartesianGrid,
    LineChart, Line
} from 'recharts';
import Card from './Card';
import { Icon } from './Icon';

interface ChartDataPoint {
    name: string;
    value: number;
    [key: string]: string | number; // Allow indexing with string
}

interface VulnerabilityDataPoint {
    vector: string;
    Correct: number;
    Incorrect: number;
}

interface AccuracyDataPoint {
    name: string;
    Accuracy: number;
    Score: number;
    'Flag Detection': number;
    'Avg Score': number;
}

interface TooltipProps {
    active?: boolean;
    payload?: Array<{
        name: string;
        value: number;
        stroke?: string;
        color?: string;
        unit?: string;
    }>;
    label?: string;
}

interface AnalyticsChartsProps {
    stats: UserStats;
    filter: SimulationType | 'ALL';
}

const COLORS = {
    correct: '#10b981', // emerald-500
    incorrect: '#ef4444', // red-500
    line: '#00E5FF', // Bright Cyan
    flagDetection: '#FFB74D', // Orange
    score: '#4CAF50', // Green
    average: '#9C27B0', // Purple
    glow: 'rgba(0, 229, 255, 0.5)' // Glow effect for line
};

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

const ChartCard: React.FC<{title: string, tooltipText: string, yAxisLabel?: string, children: React.ReactNode, className?: string}> = 
({title, tooltipText, yAxisLabel, children, className}) => (
    <Card className={className}>
        <div className="flex justify-center items-center gap-2">
            <h3 className="text-xl font-bold text-brand-accent mb-1 text-center font-display">{title}</h3>
            <div title={tooltipText}>
                 <Icon name="info" className="w-4 h-4 text-brand-subtle cursor-help" />
            </div>
        </div>
        {yAxisLabel && <p className="text-center text-xs text-brand-subtle -mt-1 mb-2">{yAxisLabel}</p>}
        {children}
    </Card>
);


const AnalyticsCharts: React.FC<AnalyticsChartsProps> = ({ stats, filter }) => {

    // Data for Pie Chart
    const performanceData = useMemo<ChartDataPoint[]>(() => {
        let correct, total;
        if (filter === 'ALL' || !stats.performanceByType[filter]) {
            correct = stats.correctScenarios;
            total = stats.totalScenarios;
        } else {
            const perf = stats.performanceByType[filter]!;
            correct = perf.correct;
            total = perf.total;
        }
        return [
            { name: 'Correct', value: correct },
            { name: 'Incorrect', value: total - correct }
        ].filter(d => d.value > 0);
    }, [stats, filter]);

    // Data for Bar Chart
    const vulnerabilityData = Object.entries(stats.performanceByType)
        .filter(([_, data]) => (data as { total: number }).total > 0) // Only show types with data
        .map(([type, data]) => {
            const perfData = data as { correct: number; total: number };
            return {
                vector: typeLabels[type as SimulationType] || type,
                Correct: perfData.correct,
                Incorrect: perfData.total - perfData.correct,
            };
        });

    // Data for Line Chart
    const accuracyHistoryData = useMemo<AccuracyDataPoint[]>(() => {
        let correctCount = 0;
        let totalScore = 0;
        const historyToProcess = filter === 'ALL' 
            ? stats.history 
            : stats.history.filter(attempt => attempt.vector === filter);
        
        if (historyToProcess.length === 0) return [];

        return historyToProcess.map((attempt, index) => {
            if (attempt.correct) {
                correctCount++;
            }
            totalScore += attempt.score;
            const accuracy = ((correctCount / (index + 1)) * 100);
            const avgScore = totalScore / (index + 1);
            const flagAccuracy = (attempt.selectedFlags.length / attempt.totalFlags) * 100;
            
            return {
                name: `Attempt ${index + 1}`,
                Accuracy: parseFloat(accuracy.toFixed(1)),
                Score: attempt.score,
                'Flag Detection': parseFloat(flagAccuracy.toFixed(1)),
                'Avg Score': parseFloat(avgScore.toFixed(1))
            };
        });
    }, [stats, filter]);

    const CustomTooltip = ({ active, payload, label }: TooltipProps) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-brand-secondary/95 backdrop-blur-md p-3 border border-brand-accent/30 rounded-lg shadow-lg">
                    <p className="font-display text-brand-light font-bold mb-2 border-b border-brand-subtle/20 pb-1">{label}</p>
                    <div className="space-y-1">
                        {payload.map((p: any, i: number) => (
                            <div key={i} className="flex items-center justify-between gap-4">
                                <span className="text-brand-subtle">{p.name}:</span>
                                <span style={{ color: p.color || p.stroke }} className="font-mono font-bold">
                                    {p.value}{p.unit || ''}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="grid md:grid-cols-2 gap-8">
            <ChartCard
                className="md:col-span-1"
                title="Performance Breakdown"
                tooltipText="Ratio of correctly identified scenarios versus incorrect ones for the selected filter."
            >
                <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                        <Pie
                            data={performanceData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            outerRadius={90}
                            labelLine={false}
                            label={(props) => {
                                const value = Number(props.value);
                                const total = performanceData.reduce((a, b) => a + b.value, 0);
                                const percentage = value ? (value / total) * 100 : 0;
                                return percentage ? `${Math.round(percentage)}%` : '';
                            }}
                        >
                            {performanceData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.name === 'Correct' ? COLORS.correct : COLORS.incorrect} />
                            ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                        <Legend wrapperStyle={{ color: 'rgb(var(--color-text-subtle))' }}/>
                    </PieChart>
                </ResponsiveContainer>
            </ChartCard>

            {accuracyHistoryData.length > 0 && (
                <ChartCard
                    className="md:col-span-1"
                    title="Accuracy Over Time"
                    tooltipText="Tracks your cumulative accuracy percentage with each simulation you complete for the selected filter."
                    yAxisLabel="Accuracy (%)"
                >
                    <ResponsiveContainer width="100%" height={300}>
                        <svg className="absolute w-0 h-0">
                            <defs>
                                <filter id="line-glow" x="-50%" y="-50%" width="200%" height="200%">
                                    <feGaussianBlur stdDeviation="4" result="coloredBlur" in="SourceGraphic" />
                                    <feMerge>
                                        <feMergeNode in="coloredBlur"/>
                                        <feMergeNode in="SourceGraphic"/>
                                    </feMerge>
                                </filter>
                                <linearGradient id="accuracy-gradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={COLORS.line} stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor={COLORS.line} stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                        </svg>
                        <LineChart data={accuracyHistoryData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--color-accent)/0.1)" />
                            <XAxis dataKey="name" stroke="rgb(var(--color-text-subtle))" fontSize={12} />
                            <YAxis domain={[0, 100]} stroke="rgb(var(--color-text-subtle))" fontSize={12} unit="%" />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend wrapperStyle={{ color: 'rgb(var(--color-text-subtle))' }} />
                            <Line 
                                type="monotone" 
                                dataKey="Accuracy" 
                                unit="%" 
                                stroke={COLORS.line} 
                                strokeWidth={3} 
                                dot={{ r: 4, fill: COLORS.line }} 
                                activeDot={{ r: 8 }} 
                                filter="url(#line-glow)"
                                fillOpacity={1}
                                fill="url(#accuracy-gradient)" 
                            />
                            <Line 
                                type="monotone" 
                                dataKey="Flag Detection" 
                                unit="%" 
                                stroke={COLORS.flagDetection} 
                                strokeWidth={2} 
                                dot={{ r: 3, fill: COLORS.flagDetection }}
                            />
                            <Line 
                                type="monotone" 
                                dataKey="Score" 
                                stroke={COLORS.score} 
                                strokeWidth={2} 
                                dot={{ r: 3, fill: COLORS.score }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </ChartCard>
            )}

            {filter === 'ALL' && (
                 <ChartCard
                    className="md:col-span-2"
                    title="Vulnerability by Type"
                    tooltipText="Shows which attack vectors you are most and least successful at identifying."
                    yAxisLabel="Incident Count"
                >
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={vulnerabilityData} barSize={40} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--color-accent)/0.1)" />
                            <XAxis dataKey="vector" stroke="rgb(var(--color-text-subtle))" fontSize={12} />
                            <YAxis stroke="rgb(var(--color-text-subtle))" fontSize={12} />
                            <Tooltip content={<CustomTooltip />} cursor={{fill: 'rgb(var(--color-accent)/0.1)'}} />
                            <Legend wrapperStyle={{ color: 'rgb(var(--color-text-subtle))' }} />
                            <Bar dataKey="Correct" stackId="a" fill={COLORS.correct} />
                            <Bar dataKey="Incorrect" stackId="a" fill={COLORS.incorrect} radius={[4, 4, 0, 0]}/>
                        </BarChart>
                    </ResponsiveContainer>
                </ChartCard>
            )}
        </div>
    );
};

export default AnalyticsCharts;
