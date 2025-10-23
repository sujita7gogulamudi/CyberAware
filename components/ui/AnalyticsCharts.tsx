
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

interface AnalyticsChartsProps {
    stats: UserStats;
    filter: SimulationType | 'ALL';
}

const COLORS = {
    correct: '#10b981', // emerald-500
    incorrect: '#ef4444', // red-500
    line: '#00E5FF' // Bright Cyan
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
    const performanceData = useMemo(() => {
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
    const vulnerabilityData = Object.entries(stats.performanceByType).map(([type, data]) => {
        const perfData = data as { correct: number; total: number };
        return {
            vector: typeLabels[type as SimulationType] || type,
            Correct: perfData.correct,
            Incorrect: perfData.total - perfData.correct,
        };
    });

    // Data for Line Chart
    const accuracyHistoryData = useMemo(() => {
        let correctCount = 0;
        const historyToProcess = filter === 'ALL' 
            ? stats.history 
            : stats.history.filter(attempt => attempt.vector === filter);
        
        if (historyToProcess.length === 0) return [];

        return historyToProcess.map((attempt, index) => {
            if (attempt.correct) {
                correctCount++;
            }
            const accuracy = ((correctCount / (index + 1)) * 100);
            return {
                name: `Attempt ${index + 1}`,
                Accuracy: parseFloat(accuracy.toFixed(1))
            };
        });
    }, [stats, filter]);

    const CustomTooltip = ({ active, payload, label }: any) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-brand-secondary/80 backdrop-blur-sm p-2 border border-brand-subtle/20 rounded-md text-sm">
                    <p className="label text-brand-light font-bold">{`${label}`}</p>
                    {payload.map((p: any, i: number) => (
                        <p key={i} style={{ color: p.color || p.stroke }}>{`${p.name}: ${p.value}${p.unit || ''}`}</p>
                    ))}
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
                        <Pie data={performanceData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} labelLine={false} label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                            if (!percent) return null;
                            const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                            const x = cx + radius * Math.cos(-midAngle * Math.PI / 180);
                            const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);
                            return (
                                <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">
                                    {`${(percent * 100).toFixed(0)}%`}
                                </text>
                            );
                        }}>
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
                            </defs>
                        </svg>
                        <LineChart data={accuracyHistoryData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--color-accent)/0.1)" />
                            <XAxis dataKey="name" stroke="rgb(var(--color-text-subtle))" fontSize={12} />
                            <YAxis domain={[0, 100]} stroke="rgb(var(--color-text-subtle))" fontSize={12} unit="%" />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend wrapperStyle={{ color: 'rgb(var(--color-text-subtle))' }} />
                            <Line type="monotone" dataKey="Accuracy" unit="%" stroke={COLORS.line} strokeWidth={3} dot={{ r: 4, fill: COLORS.line }} activeDot={{ r: 8 }} filter="url(#line-glow)" />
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
