
import React, { useEffect, useRef } from 'react';
import { ToolResult } from '../../types';

interface EvidenceTerminalProps {
    results: ToolResult[];
}

const EvidenceTerminal: React.FC<EvidenceTerminalProps> = ({ results }) => {
    const terminalRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (terminalRef.current) {
            terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
        }
    }, [results]);

    return (
        <div ref={terminalRef} className="bg-black/50 text-green-400 font-mono text-sm rounded-md p-3 h-40 overflow-y-auto border border-green-400/20">
            {results.map((r, index) => (
                <div key={index} className="mb-2">
                    <p className="text-yellow-400">&gt; run_analysis --tool {r.tool}</p>
                    <p className="whitespace-pre-wrap">{r.result}</p>
                </div>
            ))}
             <div className="animate-pulse">_</div>
        </div>
    );
};

export default EvidenceTerminal;
