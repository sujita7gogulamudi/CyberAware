
import React, { useState } from 'react';
import { SimulationScenario, AnalysisTool, ToolResult } from '../../types';
import { Icon } from './Icon';
import EvidenceTerminal from './EvidenceTerminal';
import { IconName } from '../../types';

interface ToolkitProps {
    analysis: SimulationScenario['analysis'];
    availableTools: AnalysisTool[];
}

const toolInfo: Record<AnalysisTool, { label: string, icon: IconName }> = {
    'scan_link': { label: "Analyze URL", icon: 'scan' },
    'check_sender': { label: "Check Sender", icon: 'user' },
    'inspect_headers': { label: "Inspect Headers", icon: 'header' },
};

const Toolkit: React.FC<ToolkitProps> = ({ analysis, availableTools }) => {
    const [usedTools, setUsedTools] = useState<ToolResult[]>([]);
    const [activeTool, setActiveTool] = useState<AnalysisTool | null>(null);

    const handleToolUse = (tool: AnalysisTool) => {
        if (usedTools.some(t => t.tool === tool)) return; // Don't re-use tools

        setActiveTool(tool);
        
        // Simulate an async operation
        setTimeout(() => {
            const resultText = analysis[tool as keyof typeof analysis];
            if(resultText) {
                setUsedTools(prev => [...prev, { tool, result: resultText }]);
            }
            setActiveTool(null);
        }, 1500);
    };

    return (
        <div className="space-y-4">
            <div>
                <h3 className="text-lg font-bold text-brand-subtle text-center mb-3">Analyst Toolkit</h3>
                <div className="grid grid-cols-3 gap-2">
                    {availableTools.map(tool => {
                         const isUsed = usedTools.some(t => t.tool === tool);
                         const isRunning = activeTool === tool;
                         return (
                            <button
                                key={tool}
                                onClick={() => handleToolUse(tool)}
                                disabled={isUsed || !!activeTool}
                                className={`p-2 border border-brand-subtle/30 rounded-md flex flex-col items-center justify-center text-xs space-y-1 transition-colors
                                    ${isUsed ? 'bg-brand-accent/30 text-brand-light cursor-not-allowed' : 'hover:bg-brand-subtle/10'}
                                    ${isRunning ? 'animate-pulse' : ''}
                                    disabled:opacity-50
                                `}
                            >
                                <Icon name={toolInfo[tool].icon} className="w-6 h-6" />
                                <span>{toolInfo[tool].label}</span>
                            </button>
                         );
                    })}
                </div>
            </div>
            {usedTools.length > 0 && (
                <div>
                     <h3 className="text-lg font-bold text-brand-subtle text-center mb-2">Evidence</h3>
                            <EvidenceTerminal
                                role="defender"
                                sessionId={''}
                                results={usedTools}
                                onAction={async () => {}}
                                onScoreUpdate={async () => {}}
                            />
                </div>
            )}
        </div>
    );
};

export default Toolkit;