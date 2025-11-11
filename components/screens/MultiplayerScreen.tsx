import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { MultiplayerSession, MultiplayerScenario, MultiplayerRole } from '../../types';
import { multiplayerService } from '../../services/multiplayerService';
import Button from '../ui/Button';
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

    const fetchScreenData = useCallback(async () => {
        setError(null);
        try {
            const [fetchedSessions, fetchedScenarios] = await Promise.all([
                multiplayerService.getAvailableSessions(),
                multiplayerService.getMultiplayerScenarios(),
            ]);
            // Use server-provided list directly. Server performs sanity filtering.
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
            // pass the scenarioConfig so server persists the role definitions & time limits
            const session = await multiplayerService.createSession(selectedScenarioId, selectedRole, selectedScenario?.scenarioConfig || {});
            navigate(`/multiplayer/${session._id}`);
        } catch (err) {
            setError('Error creating the session. The network may be unstable.');
        }
    };

    const handleJoinSession = async (sessionId: string) => {
        try {
            // Ask for room code
            const code = window.prompt('Enter room code to join this session:');
            if (code === null) return; // cancelled
            const session = await multiplayerService.joinSession(sessionId, selectedRole, code.trim());
            navigate(`/multiplayer/${session._id}`);
        } catch (err) {
            setError('Failed to join the game. The room code may be incorrect or the session is no longer available.');
        }
    };

    const selectedScenario = useMemo(() => scenarios.find(s => s._id === selectedScenarioId), [scenarios, selectedScenarioId]);
    // Normalize role matching because DB roles are capitalized (e.g. 'Attacker') while our enum uses lowercase
    const roleDetails = useMemo(() => selectedScenario?.scenarioConfig.roles.find((r: any) => r.name.toLowerCase() === selectedRole), [selectedScenario, selectedRole]);

    if (isLoading) {
        return <Loader message="Syncing with the multiplayer network..." />;
    }

    return (
        <div className="w-full max-w-7xl mx-auto p-4 md:p-8 bg-brand-background text-brand-light font-cyber">
            <header className="text-center mb-12 relative">
                <h1 className="text-5xl md:text-6xl font-bold text-cyber-neon-pink animate-pulse">Multiplayer Lobby</h1>
                <p className="text-lg text-brand-subtle mt-2">Forge an alliance or become the ghost in the machine.</p>
            </header>

            {error && (
                <div className="bg-red-900 border border-red-500 text-white p-4 rounded-lg mb-8 text-center shadow-lg animate-fade-in">
                    <p className="font-bold">Network Error:</p>
                    <p>{error}</p>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                <div className="lg:col-span-3 bg-brand-primary-dark p-6 rounded-xl border border-cyber-neon-blue/30 shadow-cyber-blue">
                    <h2 className="text-3xl font-semibold text-cyber-neon-blue mb-6">// Start New Operation</h2>
                    
                    <div className="mb-6">
                        <h3 className="text-xl text-brand-light mb-3">1. Select Scenario:</h3>
                        <div className="flex space-x-4 overflow-x-auto p-2 scrollbar-thin scrollbar-thumb-cyber-neon-blue scrollbar-track-brand-primary">
                            {scenarios.map(scenario => (
                                <button key={scenario._id} onClick={() => setSelectedScenarioId(scenario._id)} className={`min-w-[200px] p-4 rounded-lg text-left border-2 transition-all duration-300 ${selectedScenarioId === scenario._id ? 'border-cyber-neon-pink bg-brand-primary' : 'border-brand-subtle/50 hover:bg-brand-primary'}`}>
                                    <p className="font-bold text-lg">{scenario.name}</p>
                                    <p className="text-sm text-brand-subtle">{scenario.difficulty}</p>
                                </button>
                            ))}
                        </div>
                    </div>

                    {selectedScenario && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
                            <div>
                                <h3 className="text-xl text-brand-light mb-3">2. Choose Role:</h3>
                                <div className="flex gap-4 mb-4">
                                    {selectedScenario.scenarioConfig.roles.map((role: any) => {
                                        const roleKey = role.name.toLowerCase();
                                        return (
                                            <Button key={role.name} onClick={() => setSelectedRole(roleKey as MultiplayerRole)} variant={selectedRole === roleKey ? 'primary' : 'secondary'} className="flex-1">
                                                <Icon name={roleKey === 'attacker' ? 'swords' : 'shield'} className="w-5 h-5 mr-2" />
                                                {role.name}
                                            </Button>
                                        );
                                    })}
                                </div>
                                {roleDetails && (
                                  <div className="bg-brand-primary p-4 rounded-lg border border-brand-subtle/30">
                                      <p className="text-brand-subtle">{roleDetails.description}</p>
                                  </div>
                                )}
                            </div>
                            
                            <div>
                                <h3 className="text-xl text-brand-light mb-3">3. Objectives:</h3>
                                {roleDetails && (
                                    <ul className="space-y-2 list-disc list-inside bg-brand-primary p-4 rounded-lg border border-brand-subtle/30 h-full">
                                        {roleDetails.objectives.map((obj, i) => <li key={i} className="text-brand-subtle">{obj}</li>)}
                                    </ul>
                                )}
                            </div>
                        </div>
                    )}
                    
                    <div className="mt-8 text-center">
                        <Button onClick={handleCreateSession} size="lg" className="w-full md:w-auto" disabled={!selectedScenario || isLoading} variant="primary">
                           <Icon name="plus-circle" className="w-6 h-6 mr-3"/> Launch Operation
                        </Button>
                    </div>
                </div>

                <div className="lg:col-span-2 bg-brand-primary-dark p-6 rounded-xl border border-cyber-neon-pink/30 shadow-cyber-pink">
                    <h2 className="text-3xl font-semibold text-cyber-neon-pink mb-6">// Join Operation</h2>
                    <div className="mb-4 flex justify-between items-center">
                        <p className="text-sm text-brand-subtle">Join an existing operation with a room code.</p>
                        <div>
                            <Button onClick={async () => {
                                if (!selectedRole) {
                                    setError('Please select a role on the left before joining by code.');
                                    return;
                                }
                                const code = window.prompt('Enter room code to join:');
                                if (code === null) return;
                                try {
                                    setIsLoading(true);
                                    const session = await multiplayerService.joinByCode(code.trim(), selectedRole);
                                    navigate(`/multiplayer/${session._id}`);
                                } catch (err) {
                                    setError('No session with that code was found, or the code is invalid.');
                                } finally {
                                    setIsLoading(false);
                                }
                            }} variant="secondary">Join by Code</Button>
                        </div>
                    </div>

                </div>
            </div>

            <div className="mt-12 text-center">
                 <Button onClick={() => navigate('/')} variant='outline'>
                    <Icon name="arrow-left" className="w-5 h-5 mr-2" />
                    Return to Command Center
                </Button>
            </div>
        </div>
    );
};

export default MultiplayerScreen;
