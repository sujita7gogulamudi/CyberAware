

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { BitbContent, ScenarioResult, SimulationScenario } from '../../types';
import { Icon } from '../ui/Icon';
import Button from '../ui/Button';

interface BitbSimulationProps {
    scenario: SimulationScenario;
    content: BitbContent;
    onComplete: (result: ScenarioResult) => void;
}

const providerDetails = {
    Google: { color: '#4285F4', name: 'Google' },
    Microsoft: { color: '#2F2F2F', name: 'Microsoft' },
    Okta: { color: '#007DC1', name: 'Okta' },
};

const ProviderIcon: React.FC<{ provider: 'Google' | 'Microsoft' | 'Okta' }> = ({ provider }) => {
    if (provider === 'Microsoft') {
        return (
            <div className="w-5 h-5 grid grid-cols-2 grid-rows-2 gap-px">
                <div className="bg-[#F25022]"></div>
                <div className="bg-[#7FBA00]"></div>
                <div className="bg-[#00A4EF]"></div>
                <div className="bg-[#FFB900]"></div>
            </div>
        )
    }
    const style: React.CSSProperties = {
        width: '20px',
        height: '20px',
        borderRadius: provider === 'Google' ? '50%' : '2px',
        backgroundColor: providerDetails[provider].color,
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 'bold',
        fontSize: '12px',
        fontFamily: 'sans-serif',
    };
    return <div style={style}>{provider.charAt(0)}</div>;
};

type GameState = 'initial' | 'popup_shown' | 'investigating' | 'failed' | 'success';

const BitbSimulation: React.FC<BitbSimulationProps> = ({ scenario, content, onComplete }) => {
    const [gameState, setGameState] = useState<GameState>('initial');
    const [discoveredClues, setDiscoveredClues] = useState<string[]>([]);
    
    const [isDragging, setIsDragging] = useState(false);
    const [position, setPosition] = useState({ x: window.innerWidth / 2 - 200, y: window.innerHeight / 2 - 250 });
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
    const [isColliding, setIsColliding] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);
    const popupRef = useRef<HTMLDivElement>(null);

    const addClue = useCallback((clue: string) => {
        setDiscoveredClues(prev => prev.includes(clue) ? prev : [...prev, clue]);
    }, []);

    // Effect for Focus Escape (Tab Test)
    useEffect(() => {
        if (gameState !== 'popup_shown' && gameState !== 'investigating') return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Tab' && content.expertClue?.type === 'focus-escape') {
                // Check active element after a short delay to allow focus to shift
                setTimeout(() => {
                    if (popupRef.current && !popupRef.current.contains(document.activeElement)) {
                        addClue(content.expertClue!.description);
                    }
                }, 50);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);

    }, [gameState, content.expertClue, addClue]);


    const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
        if (gameState === 'popup_shown' || gameState === 'investigating') {
            setGameState('investigating');
            if (popupRef.current) {
                setIsDragging(true);
                const popupRect = popupRef.current.getBoundingClientRect();
                setDragOffset({
                    x: e.clientX - popupRect.left,
                    y: e.clientY - popupRect.top,
                });
            }
        }
    };

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!isDragging || !popupRef.current) return;

        let newX = e.clientX - dragOffset.x;
        let newY = e.clientY - dragOffset.y;

        const canDragOutOfFrame = content.isFakePopup ? content.canBeDraggedOutOfFrame ?? false : true;

        if (!canDragOutOfFrame && containerRef.current) {
            const containerRect = containerRef.current.getBoundingClientRect();
            const popupRect = popupRef.current.getBoundingClientRect();
            
            const isOutOfBounds = newX < containerRect.left || newY < containerRect.top || newX + popupRect.width > containerRect.right || newY + popupRect.height > containerRect.bottom;

            if (isOutOfBounds) {
                setIsColliding(true);
                addClue("The pop-up window is trapped within the parent page's boundaries.");
            } else {
                setIsColliding(false);
            }
            newX = Math.max(containerRect.left, Math.min(newX, containerRect.right - popupRect.width));
            newY = Math.max(containerRect.top, Math.min(newY, containerRect.bottom - popupRect.height));
        } else {
             const startX = window.innerWidth / 2 - 200;
             const startY = window.innerHeight / 2 - 250;
             if (Math.abs(newX - startX) > 50 || Math.abs(newY - startY) > 50) {
                 addClue("The pop-up window can be moved freely, characteristic of a separate system window.");
             }
        }
        
        setPosition({ x: newX, y: newY });
    };

    const handleMouseUp = () => {
        setIsDragging(false);
        setTimeout(() => setIsColliding(false), 300);
    };

    const handleUrlSelect = () => {
        if (content.expertClue?.type === 'selectable-url' && window.getSelection()?.toString().trim() !== '') {
            addClue(content.expertClue.description);
        }
    }

    const handleResizeAttempt = (e: React.MouseEvent) => {
         e.stopPropagation();
         if (content.expertClue?.type === 'non-resizable') {
            addClue(content.expertClue.description);
         }
    }
    
    const handleFinalAction = (action: 'signin' | 'report') => {
        let isCorrect = false;
        if (action === 'report') {
            isCorrect = content.isFakePopup;
        } else if (action === 'signin') {
            isCorrect = !content.isFakePopup;
        }
        setGameState(isCorrect ? 'success' : 'failed');
    }
    
    const handleContinue = () => {
        const isCorrect = gameState === 'success';
        onComplete({ scenario, selectedFlagIds: [], isCorrect });
    };
    
    const isGameOver = gameState === 'success' || gameState === 'failed';

    const renderOverlay = () => {
        if (!isGameOver) return null;
        
        const title = gameState === 'success' ? "Assessment Correct!" : "Assessment Incorrect!";
        const icon: 'check' | 'close' = gameState === 'success' ? 'check' : 'close';
        const bgColor = gameState === 'success' ? 'bg-green-900/90' : 'bg-red-900/90';

        return (
            <div className={`absolute inset-0 ${bgColor} backdrop-blur-sm flex flex-col items-center justify-center text-center text-white z-30 animate-fade-in`}>
                <Icon name={icon} className="w-24 h-24 mb-4" />
                <h2 className="text-4xl font-bold font-display text-glow">{title}</h2>
                <p className="mt-4 max-w-lg text-lg bg-black/30 p-4 rounded-md">{scenario.analysis.explanation}</p>
                <Button onClick={handleContinue} variant={gameState === 'success' ? "success" : "danger"} className="mt-8">Continue</Button>
            </div>
        );
    }

    return (
        <div 
            className="w-full h-full bg-brand-primary flex flex-col relative overflow-hidden select-none"
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
        >
            <div ref={containerRef} className="w-full h-full flex">
                {/* Investigation Panel */}
                <div className="w-1/4 h-full bg-brand-secondary p-4 flex flex-col border-r border-brand-subtle/20 shadow-lg">
                    <h2 className="text-2xl font-bold text-brand-accent font-display mb-4 border-b pb-2 border-brand-accent/50">Investigation</h2>
                    <p className="text-sm text-brand-subtle mb-4">Perform forensic tests on the pop-up to uncover evidence.</p>
                    <div className="flex-grow bg-black/30 rounded-lg p-3">
                         <h3 className="font-bold text-brand-light mb-2">Analyst's Notebook:</h3>
                         <ul className="space-y-2 text-sm">
                            {discoveredClues.map((clue, i) => (
                                <li key={i} className="flex items-start gap-2 text-green-300 animate-fade-in">
                                    <Icon name="check" className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                    <span>{clue}</span>
                                </li>
                            ))}
                            {discoveredClues.length === 0 && <li className="text-brand-subtle">No evidence collected yet.</li>}
                         </ul>
                    </div>
                    <div className="mt-4 pt-4 border-t border-brand-subtle/20">
                        <p className="text-center text-brand-subtle text-sm mb-3">Make your final assessment:</p>
                        <div className="space-y-2">
                            <Button onClick={() => handleFinalAction('report')} variant="danger" className="w-full" disabled={discoveredClues.length === 0}>Report as Malicious</Button>
                            <Button onClick={() => handleFinalAction('signin')} variant="success" className="w-full" disabled={discoveredClues.length === 0}>Confirm as Safe</Button>
                        </div>
                    </div>
                </div>

                {/* Main simulated browser window */}
                <main className="w-3/4 h-full p-4 flex flex-col">
                    <div className="bg-brand-secondary rounded-t-lg p-2 flex items-center gap-2 flex-shrink-0 shadow-md border-b border-brand-subtle/20">
                        <div className="flex gap-1.5">
                            <span className="w-3 h-3 bg-red-500 rounded-full"></span>
                            <span className="w-3 h-3 bg-yellow-400 rounded-full"></span>
                            <span className="w-3 h-3 bg-green-500 rounded-full"></span>
                        </div>
                        <div className={`flex-grow bg-brand-primary rounded-full px-4 py-1 text-sm flex items-center gap-2 border ${content.isFakePopup ? 'border-red-500/50' : 'border-green-500/50'}`}>
                            <Icon name="shield" className={`w-4 h-4 ${content.isFakePopup ? 'text-red-500' : 'text-green-500'}`} />
                            <span className="text-brand-light">{content.parentPageUrl}</span>
                        </div>
                    </div>

                    <div className="bg-white flex-grow rounded-b-lg p-8 relative flex items-center justify-center text-black">
                        <div className="text-center">
                            <div className="prose" dangerouslySetInnerHTML={{ __html: content.parentPageContent }} />
                            {gameState === 'initial' && (
                                <Button onClick={() => setGameState('popup_shown')} className="mt-8">
                                    {content.promptText}
                                </Button>
                            )}
                            <input type="text" className="opacity-0 absolute" aria-hidden="true" data-testid="parent-focusable" />
                        </div>
                    </div>
                </main>
            </div>
            
            {(gameState === 'popup_shown' || gameState === 'investigating') && (
                <div
                    ref={popupRef}
                    className={`absolute w-[400px] bg-white rounded-lg shadow-2xl flex flex-col border transition-transform duration-75 z-10 
                        ${isColliding ? 'border-red-500 ring-4 ring-red-500/50' : 'border-gray-300'}
                        ${(content.isFakePopup && !(content.canBeDraggedOutOfFrame)) ? '' : 'fixed'}`
                    }
                    style={{ left: `${position.x}px`, top: `${position.y}px`, transform: 'none' }}
                >
                    <div
                        className="bg-gray-100 p-2 text-sm font-sans text-gray-800 rounded-t-lg cursor-grab active:cursor-grabbing flex items-center justify-center gap-2"
                        onMouseDown={handleMouseDown}
                    >
                         <ProviderIcon provider={content.loginProvider} />
                        {content.fakeWindowTitle}
                    </div>

                    <div className="p-2 border-b border-gray-200">
                        <div onMouseUp={handleUrlSelect} className={`bg-gray-100 rounded-full px-3 py-1 text-xs text-gray-600 flex items-center gap-1.5 ${content.expertClue?.type === 'selectable-url' ? 'select-text' : 'select-none'}`}>
                             <Icon name="shield" className="w-3 h-3 text-green-600" />
                             <span className="text-green-700 font-semibold">https://</span>
                             <span className="truncate">{content.fakeWindowUrl.replace('https://', '')}</span>
                        </div>
                    </div>
                    
                    <div className="p-6 flex-grow flex flex-col text-black font-sans bg-gray-50 relative">
                         <div className="w-full bg-white p-6 rounded-lg border border-gray-300">
                             <h2 className="text-2xl font-semibold">Sign in</h2>
                             <div className="mt-4">
                                <input type="email" value={content.username} readOnly className="w-full border-b-2 border-gray-300 p-1 text-sm focus:outline-none focus:border-blue-600" />
                                <input type="password" placeholder="Enter your password" className="w-full border-b-2 border-gray-300 p-1 mt-4 text-sm focus:outline-none focus:border-blue-600" />
                                <div className="flex justify-end mt-8">
                                     <button className="bg-blue-600 text-white py-2 px-6 rounded text-sm font-semibold hover:bg-blue-700 transition-all">
                                        Sign in
                                    </button>
                                </div>
                             </div>
                         </div>
                         {content.expertClue?.type === 'non-resizable' && (
                             <div 
                                onMouseDown={handleResizeAttempt}
                                className="absolute bottom-0 right-0 w-4 h-4 cursor-nwse-resize opacity-50"
                                style={{
                                    borderBottom: '2px solid #888',
                                    borderRight: '2px solid #888',
                                }}
                             />
                         )}
                    </div>
                </div>
            )}
            {renderOverlay()}
        </div>
    );
};

export default BitbSimulation;
