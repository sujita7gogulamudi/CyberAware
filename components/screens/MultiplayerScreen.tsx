import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { MultiplayerSession, MultiplayerScenario, MultiplayerRole } from '../../types';
import { multiplayerService } from '../../services/multiplayerService';
import Button from '../ui/Button';
import Card from '../ui/Card';
import { Icon } from '../ui/Icon';
import Loader from '../ui/Loader';

const MultiplayerScreen: React.FC = () => {
    const navigate = useNavigate();
    const [sessions, setSessions] = useState<MultiplayerSession[]>([]);
    const [scenarios, setScenarios] = useState<MultiplayerScenario[]>([]);
    const [selectedScenarioId, setSelectedScenarioId] = useState<string | null>(null);
    const [selectedRole, setSelectedRole] = useState<MultiplayerRole>(MultiplayerRole.ATTACKER);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showJoinModal, setShowJoinModal] = useState(false);
    const [roomCode, setRoomCode] = useState('');

    const fetchScreenData = useCallback(async () => {
        setError(null);
        try {
            const [fetchedSessions, fetchedScenarios] = await Promise.all([
                multiplayerService.getAvailableSessions(),
                multiplayerService.getMultiplayerScenarios(),
            ]);
            setSessions(fetchedSessions);
            setScenarios(fetchedScenarios);
            if (fetchedScenarios.length > 0 && !selectedScenarioId) {
                setSelectedScenarioId(fetchedScenarios[0]._id);
            }
        } catch (err) {
            setError('Connection to the multiplayer network failed. Please check your connection and try again.');
        } finally {
            setIsLoading(false);
        }
    }, [selectedScenarioId]);

    useEffect(() => {
        fetchScreenData();
        const interval = setInterval(fetchScreenData, 5000);
        return () => clearInterval(interval);
    }, [fetchScreenData]);

    const handleCreateSession = async () => {
        if (!selectedScenarioId) {
            setError('A scenario must be selected to create a game.');
            return;
        }
        try {
            const deriveMode = (sc: MultiplayerScenario | undefined) => {
                const name = (sc?.name || '').toString().toLowerCase();
                const t = (sc?.type || '').toString().toLowerCase();
                const probe = `${name} ${t}`;
                if (probe.includes('mitm') || probe.includes('man-in-the-middle') || probe.includes('man in the middle')) return 'mitm';
                if (probe.includes('incident') || probe.includes('response') || probe.includes('live')) return 'live';
                if (probe.includes('chat') || probe.includes('support') || probe.includes('scam')) return 'support';
                return 'mitm';
            };

            const session = await multiplayerService.createSession(selectedScenarioId, selectedRole, selectedScenario?.scenarioConfig || {}, deriveMode(selectedScenario));
            navigate(`/multiplayer/${session._id}`);
        } catch (err) {
            setError('Error creating the session. The network may be unstable.');
        }
    };

    const handleJoinByCode = async () => {
        if (!selectedRole) {
            setError('Please select a role before joining.');
            return;
        }
        if (!roomCode.trim()) {
            setError('Please enter a room code.');
            return;
        }
        try {
            setIsLoading(true);
            const sessions = await multiplayerService.getAvailableSessions();
            const found = sessions.find((s: any) => 
                s.roomCode && s.roomCode.toString().trim().toUpperCase() === roomCode.toString().trim().toUpperCase()
            );
            if (!found) {
                setError('Invalid room code. Please verify and try again.');
                setIsLoading(false);
                return;
            }
            if (found.mode && found.mode !== derivedMode) {
                setError(`Mode mismatch: Room is '${found.mode}' but your scenario is '${derivedMode}'.`);
                setIsLoading(false);
                return;
            }
            const session = await multiplayerService.joinSession(found._id, selectedRole, roomCode.trim());
            navigate(`/multiplayer/${session._id}`);
        } catch (err) {
            setError('Failed to join session. Code may be invalid or expired.');
            setIsLoading(false);
        } finally {
            setShowJoinModal(false);
            setRoomCode('');
        }
    };

    const selectedScenario = useMemo(() => scenarios.find(s => s._id === selectedScenarioId), [scenarios, selectedScenarioId]);
    
    const derivedMode = useMemo(() => {
        const name = (selectedScenario?.name || '').toString().toLowerCase();
        const t = (selectedScenario?.type || '').toString().toLowerCase();
        const probe = `${name} ${t}`;
        if (probe.includes('mitm') || probe.includes('man-in-the-middle') || probe.includes('man in the middle')) return 'mitm';
        if (probe.includes('incident') || probe.includes('response') || probe.includes('live')) return 'live';
        if (probe.includes('chat') || probe.includes('support') || probe.includes('scam')) return 'support';
        return 'mitm';
    }, [selectedScenario]);
    
    const roleDetails = useMemo(() => selectedScenario?.scenarioConfig.roles.find((r: any) => r.name.toLowerCase() === selectedRole), [selectedScenario, selectedRole]);

    if (isLoading && !showJoinModal) {
        return <Loader message="Syncing with the multiplayer network..." />;
    }

    return (
        <div className="w-full max-w-7xl mx-auto">
            {/* Join Modal */}
            {showJoinModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <Card className="w-full max-w-md">
                        <div className="text-center mb-6">
                            <div className="flex justify-center mb-3">
                                <Icon name="key" className="w-12 h-12 text-brand-accent" />
                            </div>
                            <h2 className="text-3xl font-bold text-brand-light tracking-tight font-display text-glow mb-2">
                                Enter Room Code
                            </h2>
                            <p className="text-brand-subtle text-sm font-mono">
                                Join an existing operation with the host's code
                            </p>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <label className="block text-brand-light text-sm font-semibold mb-2 font-mono">
                                    Room Code
                                </label>
                                <input
                                    type="text"
                                    value={roomCode}
                                    onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                                    onKeyPress={(e) => e.key === 'Enter' && handleJoinByCode()}
                                    placeholder="Enter code here..."
                                    className="w-full px-4 py-3 bg-brand-subtle/10 border-2 border-brand-subtle/30 rounded-lg text-brand-light font-mono text-lg tracking-wider focus:border-brand-accent focus:outline-none focus:ring-2 focus:ring-brand-accent/50 transition-all placeholder:text-brand-subtle/50"
                                    autoFocus
                                />
                            </div>

                            {selectedRole && (
                                <div className="bg-brand-accent/10 border border-brand-accent/30 rounded-lg p-3">
                                    <div className="flex items-center gap-2 text-sm">
                                        <Icon name={selectedRole === 'attacker' ? 'swords' : 'shield'} className="w-4 h-4 text-brand-accent" />
                                        <span className="text-brand-subtle font-mono">
                                            Joining as: <span className="text-brand-light font-semibold">{selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)}</span>
                                        </span>
                                    </div>
                                </div>
                            )}

                            <div className="flex gap-3">
                                <Button
                                    onClick={() => {
                                        setShowJoinModal(false);
                                        setRoomCode('');
                                        setError(null);
                                    }}
                                    variant="secondary"
                                    className="flex-1"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    onClick={handleJoinByCode}
                                    disabled={!roomCode.trim() || isLoading}
                                    className="flex-1 flex items-center justify-center gap-2"
                                >
                                    <Icon name="link" className="w-5 h-5" />
                                    <span>Join Operation</span>
                                </Button>
                            </div>
                        </div>
                    </Card>
                </div>
            )}

            <header className="text-center mb-10">
                <div className="flex justify-center items-center gap-4 mb-2">
                    <Icon name="users" className="w-12 h-12 text-brand-accent" />
                    <h1 className="text-5xl font-bold text-brand-light tracking-tight font-display text-glow">Multiplayer Lobby</h1>
                </div>
                <p className="text-lg text-brand-subtle font-mono">Forge an alliance or become the ghost in the machine.</p>
            </header>

            {error && (
                <div className="bg-red-900/20 border-2 border-red-500 text-red-200 p-4 rounded-lg mb-8 shadow-glow animate-fade-in">
                    <div className="flex items-center gap-3">
                        <Icon name="alert-triangle" className="w-6 h-6 text-red-400" />
                        <div>
                            <p className="font-bold font-display">Network Error</p>
                            <p className="text-sm font-mono">{error}</p>
                        </div>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                {/* Create Session Card */}
                <Card className="lg:col-span-2">
                    <div className="text-center mb-6">
                        <h2 className="text-2xl font-bold text-brand-accent mb-2 font-display flex items-center justify-center gap-3 text-glow">
                            <Icon name="plus-circle" className="w-6 h-6"/>
                            Start New Operation
                        </h2>
                        <p className="text-brand-subtle text-sm font-mono">Configure and launch your multiplayer session</p>
                    </div>

                    {/* Scenario Selection */}
                    <div className="mb-6">
                        <h3 className="text-lg font-semibold text-brand-light mb-3 font-display flex items-center gap-2">
                            <Icon name="target" className="w-5 h-5 text-brand-accent"/>
                            Select Scenario
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {scenarios.map(scenario => (
                                <button
                                    key={scenario._id}
                                    onClick={() => setSelectedScenarioId(scenario._id)}
                                    className={`p-4 border-2 rounded-lg text-left transition-all duration-300 transform hover:scale-105 ${
                                        selectedScenarioId === scenario._id 
                                            ? 'border-brand-accent bg-brand-accent/10 shadow-glow' 
                                            : 'border-brand-subtle/30 hover:bg-brand-subtle/10'
                                    }`}
                                >
                                    <p className={`font-semibold text-base mb-1 ${
                                        selectedScenarioId === scenario._id ? 'text-brand-light' : 'text-brand-subtle'
                                    }`}>
                                        {scenario.name}
                                    </p>
                                    <p className="text-xs font-mono text-yellow-400">{scenario.difficulty}</p>
                                </button>
                            ))}
                        </div>
                    </div>

                    {selectedScenario && (
                        <div className="space-y-6 animate-fade-in">
                            {/* Role Selection */}
                            <div>
                                <h3 className="text-lg font-semibold text-brand-light mb-3 font-display flex items-center gap-2">
                                    <Icon name="users" className="w-5 h-5 text-brand-accent"/>
                                    Choose Your Role
                                </h3>
                                <div className="grid grid-cols-2 gap-3 mb-4">
                                    {selectedScenario.scenarioConfig.roles.map((role: any) => {
                                        const roleKey = role.name.toLowerCase();
                                        const isSelected = selectedRole === roleKey;
                                        return (
                                            <button
                                                key={role.name}
                                                onClick={() => setSelectedRole(roleKey as MultiplayerRole)}
                                                className={`p-4 border-2 rounded-lg transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-2 ${
                                                    isSelected
                                                        ? 'border-brand-accent bg-brand-accent/10 shadow-glow'
                                                        : 'border-brand-subtle/30 hover:bg-brand-subtle/10'
                                                }`}
                                            >
                                                <Icon 
                                                    name={roleKey === 'attacker' ? 'swords' : 'shield'} 
                                                    className={`w-6 h-6 ${isSelected ? 'text-brand-accent' : 'text-brand-subtle'}`}
                                                />
                                                <span className={`font-semibold ${isSelected ? 'text-brand-light' : 'text-brand-subtle'}`}>
                                                    {role.name}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                                {roleDetails && (
                                    <div className="bg-brand-subtle/5 border border-brand-subtle/20 p-4 rounded-lg">
                                        <p className="text-brand-subtle text-sm font-mono">{roleDetails.description}</p>
                                    </div>
                                )}
                            </div>
                            
                            {/* Objectives */}
                            {roleDetails && (
                                <div>
                                    <h3 className="text-lg font-semibold text-brand-light mb-3 font-display flex items-center gap-2">
                                        <Icon name="check-circle" className="w-5 h-5 text-brand-accent"/>
                                        Mission Objectives
                                    </h3>
                                    <div className="bg-brand-subtle/5 border border-brand-subtle/20 p-4 rounded-lg">
                                        <ul className="space-y-2">
                                            {roleDetails.objectives.map((obj, i) => (
                                                <li key={i} className="flex items-start gap-2 text-brand-subtle text-sm font-mono">
                                                    <Icon name="chevron-right" className="w-4 h-4 text-brand-accent mt-0.5 flex-shrink-0"/>
                                                    <span>{obj}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                    
                    <div className="mt-8">
                        <Button 
                            onClick={handleCreateSession} 
                            className="w-full flex items-center justify-center gap-2"
                            disabled={!selectedScenario || isLoading}
                        >
                            <Icon name="rocket" className="w-5 h-5"/>
                            <span>Launch Operation</span>
                        </Button>
                    </div>
                </Card>

                {/* Join Session Card */}
                <Card>
                    <div className="text-center mb-6">
                        <h2 className="text-2xl font-bold text-brand-accent mb-2 font-display flex items-center justify-center gap-3 text-glow">
                            <Icon name="link" className="w-6 h-6"/>
                            Join Operation
                        </h2>
                        <p className="text-brand-subtle text-sm font-mono">Enter an existing session</p>
                    </div>

                    <div className="space-y-4">
                        <div className="bg-brand-subtle/5 border border-brand-subtle/20 p-4 rounded-lg">
                            <p className="text-brand-subtle text-sm font-mono mb-4">
                                Join an active operation using a room code provided by the session host.
                            </p>
                            <Button 
                                onClick={() => setShowJoinModal(true)} 
                                variant="secondary"
                                className="w-full flex items-center justify-center gap-2"
                            >
                                <Icon name="key" className="w-5 h-5"/>
                                <span>Join by Code</span>
                            </Button>
                        </div>

                        <div className="bg-brand-subtle/5 border border-brand-subtle/20 p-4 rounded-lg">
                            <div className="flex items-start gap-2 mb-2">
                                <Icon name="info" className="w-5 h-5 text-brand-accent flex-shrink-0 mt-0.5"/>
                                <div>
                                    <p className="text-brand-light text-sm font-semibold mb-1">Quick Tips</p>
                                    <ul className="space-y-1 text-brand-subtle text-xs font-mono">
                                        <li>• Select a role first</li>
                                        <li>• Match scenario mode</li>
                                        <li>• Room codes are case-insensitive</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>

            <div className="text-center">
                <Button onClick={() => navigate('/')} variant='secondary' className="flex items-center justify-center gap-2 mx-auto">
                    <Icon name="arrow-left" className="w-5 h-5"/>
                    <span>Return to Command Center</span>
                </Button>
            </div>
        </div>
    );
};

export default MultiplayerScreen;