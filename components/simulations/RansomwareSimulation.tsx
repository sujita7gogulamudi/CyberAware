
import React, { useState, useEffect } from 'react';
import { RansomwareContent, RedFlag } from '../../types';
import { getFlagClasses } from './simulationUtils';
import InteractiveBody from './InteractiveBody';
import { Icon } from '../ui/Icon';

interface RansomwareSimulationProps {
    content: RansomwareContent;
    redFlags: RedFlag[];
    selectedFlagIds: string[];
    onToggleFlag: (id: string) => void;
    isSubmitted: boolean;
}

const FileIcon: React.FC<{ type: 'file' | 'folder' | 'executable' }> = ({ type }) => {
    const path = {
        file: "M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z",
        folder: "M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z",
        executable: "M6.429 9.75L2.25 12l4.179 2.25m0-4.5l5.571 3 5.571-3m-11.142 0L12 15.25l5.571-3M6.429 9.75L12 12.25l5.571-2.5",
    }[type];
    return <path strokeLinecap="round" strokeLinejoin="round" d={path} />
}

const RansomwareSimulation: React.FC<RansomwareSimulationProps> = ({ content, redFlags, selectedFlagIds, onToggleFlag, isSubmitted }) => {
    const [attackTriggered, setAttackTriggered] = useState(false);
    const [timer, setTimer] = useState(content.ransomNote.timer);
    const allFlagIds = redFlags.map(f => f.id);

    useEffect(() => {
        // Trigger the ransomware note after a short delay to simulate infection
        const attackTimer = setTimeout(() => {
            setAttackTriggered(true);
        }, 2000);
        return () => clearTimeout(attackTimer);
    }, []);

    useEffect(() => {
        if (!attackTriggered || isSubmitted) return;

        const interval = setInterval(() => {
            setTimer(prevTimer => {
                const parts = prevTimer.split(':').map(Number);
                if (parts.length !== 3) return prevTimer;

                let [h, m, s] = parts;
                
                if (s > 0) {
                    s--;
                } else if (m > 0) {
                    s = 59;
                    m--;
                } else if (h > 0) {
                    s = 59;
                    m = 59;
                    h--;
                } else {
                    clearInterval(interval);
                    return "00:00:00";
                }

                const pad = (num: number) => num.toString().padStart(2, '0');
                return `${pad(h)}:${pad(m)}:${pad(s)}`;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [attackTriggered, isSubmitted]);


    return (
        <div className="w-full h-full bg-cover bg-center relative" style={{ backgroundImage: "url('https://source.unsplash.com/random/1200x800?nature')" }}>
            {/* Desktop Files */}
            <div className="p-4 grid grid-cols-6 gap-4">
                {content.desktopFiles.map(file => (
                     <div
                        key={file.id}
                        data-flag-id={file.id}
                        onClick={() => !isSubmitted && onToggleFlag(file.id)}
                        className={`flex flex-col items-center p-2 rounded text-center text-white text-shadow-lg ${getFlagClasses(file.id, selectedFlagIds, allFlagIds, isSubmitted)}`}
                     >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12 drop-shadow-lg">
                           <FileIcon type={file.icon} />
                        </svg>
                        <span className="text-xs mt-1 bg-black/30 px-1 rounded">{file.name}</span>
                    </div>
                ))}
            </div>

            {/* Ransomware Note Overlay */}
            {attackTriggered && (
                 <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 transition-opacity duration-500">
                    <div className="w-full max-w-3xl bg-red-900/80 border-4 border-red-500 text-red-100 p-8 shadow-2xl shadow-red-500/50">
                        <div className="text-center mb-6">
                            <Icon name="ransomware" className="w-24 h-24 mx-auto text-red-400 animate-pulse" />
                            <h1 className="text-4xl font-extrabold font-mono mt-4">{content.ransomNote.title}</h1>
                        </div>
                        <div className="text-lg font-mono mb-6">
                             <InteractiveBody 
                                body={content.ransomNote.body}
                                onToggleFlag={onToggleFlag}
                                selectedFlagIds={selectedFlagIds}
                                redFlags={redFlags}
                                isSubmitted={isSubmitted}
                            />
                        </div>
                        <div className="bg-black/50 p-4 rounded-lg text-center">
                            <p className="text-sm uppercase text-red-300">Payment must be sent within:</p>
                            <p className="text-5xl font-mono font-bold text-white my-2">{timer}</p>
                             <p className="text-sm uppercase text-red-300">Send 0.5 BTC to:</p>
                             <p className="text-sm font-mono text-white break-all">{content.ransomNote.bitcoinAddress}</p>
                        </div>
                    </div>
                 </div>
            )}
        </div>
    );
};

export default RansomwareSimulation;
