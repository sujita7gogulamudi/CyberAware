import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { multiplayerService } from '../../services/multiplayerService';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Loader from '../ui/Loader';
import EnhancedAttackAnimation from '../ui/EnhancedAttackAnimation';
import ChatComposer from '../ui/ChatComposer';
import SuggestionsPanel from '../ui/SuggestionsPanel';
import { io, Socket } from 'socket.io-client';
import EvidenceTerminal from '../ui/EvidenceTerminal';
import RoleOnboardingModal from '../ui/RoleOnboardingModal';
import RoleHintPanel from '../ui/RoleHintPanel';

interface MultiplayerSessionProps {
  sessionId?: string;
  onCreateSession?: (role: string) => void;
}

const MultiplayerSimulationScreen: React.FC<MultiplayerSessionProps> = ({ sessionId, onCreateSession }) => {
  const params = useParams();
  const routeSessionId = params.sessionId;
  const navigate = useNavigate();

  const [availableSessions, setAvailableSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState('');
  const [session, setSession] = useState<any | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState<{ [key: string]: boolean }>(() => {
    const saved = localStorage.getItem('hasSeenOnboarding');
    return saved ? JSON.parse(saved) : {};
  });
  const socketRef = useRef<Socket | null>(null);
  const [mode, setMode] = useState<'mitm' | 'live' | 'support'>('mitm');
  const [chatPrefill, setChatPrefill] = useState<string | undefined>(undefined);
  const [timelineState, setTimelineState] = useState<{ [k: string]: boolean }>({});

  // Show onboarding for new roles
  useEffect(() => {
    if (session?.participants) {
      const getStoredUserIdentifier = () => {
        try {
          const raw = localStorage.getItem('user');
          const userIdSimple = localStorage.getItem('userId');
          if (raw) {
            const parsed = JSON.parse(raw);
            return parsed?.id || parsed?._id || parsed?.username || userIdSimple;
          }
          return userIdSimple;
        } catch (e) {
          return localStorage.getItem('userId');
        }
      };

      const storedIdent = getStoredUserIdentifier();

      const participant = session.participants.find((p: any) => {
        // p.userId may be an object (populated) or a string
        const pidObj = p.userId;
        if (!storedIdent) return false;
        if (typeof pidObj === 'string') return pidObj === storedIdent || pidObj === localStorage.getItem('userId');
        if (typeof pidObj === 'object') {
          return pidObj._id === storedIdent || pidObj.id === storedIdent || pidObj.username === storedIdent;
        }
        return false;
      });
      
      if (participant && !hasSeenOnboarding[participant.role]) {
        setShowOnboarding(true);
        setHasSeenOnboarding(prev => {
          const updated = { ...prev, [participant.role]: true };
          localStorage.setItem('hasSeenOnboarding', JSON.stringify(updated));
          return updated;
        });
      }
    }
  }, [session?.participants]);

  // Load session or available sessions
  useEffect(() => {
    const sid = sessionId || routeSessionId;
    const loadData = async () => {
      try {
        setLoading(true);
        if (sid) {
          const sessionData = await multiplayerService.getSessionDetails(sid);
          setSession(sessionData);
        } else {
          const sessions = await multiplayerService.getAvailableSessions();
          // Use server-provided session list directly. Avoid client-side filtering that may hide newly-created sessions.
          setAvailableSessions(sessions);
        }
      } catch (err) {
        console.error('Failed to load data:', err);
        setError(sid ? 'Failed to load session' : 'Failed to load available sessions');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [sessionId, routeSessionId]);

  // Socket connection
  useEffect(() => {
    if (session?._id) {
      // Connect to server socket (server listens on port 4000)
      socketRef.current = io('http://localhost:4000');

      socketRef.current.on('connect', () => {
        console.log('Connected to WebSocket');
        // Join the session room on the server so this client receives session updates
        socketRef.current?.emit('joinSession', session._id);
      });

      // Listen for server-side session updates (server emits 'sessionUpdated')
      socketRef.current.on('sessionUpdated', (updatedSession: any) => {
        setSession(updatedSession);
      });

      return () => {
        try {
          socketRef.current?.emit('leaveSession', session._id);
        } catch (e) {
          // ignore
        }
        socketRef.current?.disconnect();
        socketRef.current = null;
      };
    }
  }, [session?._id]);

  // Ensure the UI uses the session-level mode (creator chooses mode before session creation)
  useEffect(() => {
    if (session && session.mode) {
      // normalize server mode values
      const m = (session.mode || '').toString().toLowerCase();
      if (m === 'mitm' || m === 'live' || m === 'support') setMode(m as any);
    }
  }, [session]);

  const handleCreateSession = async () => {
    if (!selectedRole) {
      setError('Please select a role first');
      return;
    }

    try {
      setLoading(true);
      if (onCreateSession) {
        await onCreateSession(selectedRole);
      }
    } catch (err) {
      setError('Failed to create session');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinSession = async (sessionId: string) => {
    if (!selectedRole) {
      setError('Please select a role first');
      return;
    }

    try {
      setLoading(true);
      const code = window.prompt('Enter room code to join this session:');
      if (code === null) return;
      await multiplayerService.joinSession(sessionId, selectedRole, code.trim());
      navigate(`/multiplayer/session/${sessionId}`);
    } catch (err) {
      setError('Failed to join session. The room code may be incorrect or the session may be unavailable.');
    } finally {
      setLoading(false);
    }
  };



  const updateScore = async (delta: number) => {
    if (!session) return;
    try {
      await multiplayerService.updateScore(session._id, delta);
    } catch (err) {
      console.error('Failed to update score:', err);
    }
  };

  const handleActionClick = async (action: string) => {
    if (!session || !session._id) return;
    try {
      await multiplayerService.recordAction(session._id, action, {});
    } catch (err) {
      console.error('Failed to record action:', err);
    }
  };

  if (loading) {
    return <Loader message="Loading..." />;
  }

  if (error) {
    return (
      <div className="text-center p-4">
        <div className="text-red-500 mb-4">{error}</div>
        <Button onClick={() => window.location.reload()}>Retry</Button>
      </div>
    );
  }

  if (session) {
    const getStoredUserIdentifier = () => {
      try {
        const raw = localStorage.getItem('user');
        const userIdSimple = localStorage.getItem('userId');
        if (raw) {
          const parsed = JSON.parse(raw);
          return parsed?.id || parsed?._id || parsed?.username || userIdSimple;
        }
        return userIdSimple;
      } catch (e) {
        return localStorage.getItem('userId');
      }
    };

    const storedIdent = getStoredUserIdentifier();

  const creatorId = session.participants?.[0]?.userId?._id || session.participants?.[0]?.userId;

    const participant = session.participants.find((p: any) => {
      const pidObj = p.userId;
      if (!storedIdent) return false;
      if (typeof pidObj === 'string') return pidObj === storedIdent || pidObj === localStorage.getItem('userId');
      if (typeof pidObj === 'object') {
        return pidObj._id === storedIdent || pidObj.id === storedIdent || pidObj.username === storedIdent;
      }
      return false;
    });

    const role = participant?.role || null;
    const otherParticipant = session.participants.find((p: any) => p !== participant);
    const bothRolesPresent = session.participants.some((p: any) => p.role === 'attacker') && 
                            session.participants.some((p: any) => p.role === 'defender');

    // Calculate phases and suggested actions
    const attackerActions = participant?.role === 'attacker' ? participant?.actions || [] : otherParticipant?.actions || [];
    const defenderActions = participant?.role === 'defender' ? participant?.actions || [] : otherParticipant?.actions || [];
    
    let attackPhase = 'Preparing';
    if (attackerActions.some((a: any) => a.type === 'exfiltrate')) attackPhase = 'Exfiltration';
    else if (attackerActions.some((a: any) => a.type === 'deploy' || a.type === 'deploy_ap')) attackPhase = 'Payload Deployed';
    else if (attackerActions.some((a: any) => a.type === 'scan')) attackPhase = 'Reconnaissance';

    let defenderPhase = 'Monitoring';
    if (defenderActions.some((a: any) => a.type === 'block')) defenderPhase = 'Active Defense';
    else if (defenderActions.some((a: any) => a.type === 'analyze')) defenderPhase = 'Analysis';
    else if (defenderActions.some((a: any) => a.type === 'monitor')) defenderPhase = 'Monitoring';

    const attackerSuggested = attackPhase === 'Preparing' ? ['scan', 'deploy'] 
      : attackPhase === 'Reconnaissance' ? ['deploy', 'inject'] 
      : attackPhase === 'Payload Deployed' ? ['inject', 'exfiltrate'] 
      : ['exfiltrate'];

    const defenderSuggested = defenderPhase === 'Monitoring' ? ['monitor', 'scan']
      : defenderPhase === 'Analysis' ? ['analyze', 'block']
      : ['block', 'monitor'];

    // Derive a simple attack type for the animation component from the scenario
    const determineAttackType = (scenario: any) => {
      const title = (scenario?.name || scenario?.title || '').toString().toLowerCase();
      if (title.includes('mitm') || title.includes('man-in-the-middle')) return 'MITM' as const;
      if (title.includes('phish') || title.includes('email')) return 'PHISHING' as const;
      if (title.includes('bitb') || title.includes('bank')) return 'BITB' as const;
      if (title.includes('ransom')) return 'RANSOMWARE' as const;
      if (title.includes('sql')) return 'SQL_INJECTION' as const;
      if (title.includes('xss')) return 'XSS' as const;
      if (title.includes('ddos')) return 'DDoS' as const;
      return 'PHISHING' as const;
    };

    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="mb-6">
          <div className="flex items-start justify-between gap-4 flex-col md:flex-row">
            <div>
              <h2 className="text-2xl font-bold mb-2">Operation: {session.scenarioId?.name || session.scenarioId?.title || 'Multiplayer'}</h2>
              <p className="text-sm text-gray-400 mb-4">Status: {session.status}</p>
            </div>
          </div>

          {/* Participants at top with compact visual overview */}
          <div className="mb-4">
            <div className="p-4 bg-gray-900 rounded flex flex-col md:flex-row items-start gap-4">
              <div className="w-full md:w-56">
                <h3 className="font-semibold mb-2">Participants</h3>
                <ul className="space-y-2 text-sm">
                  {session.participants.map((p: any) => (
                    <li key={p.userId?._id || p.userId} className="flex justify-between items-center">
                      <span>{p.userId?.username || p.userId}</span>
                      <span className="text-sm text-gray-400">{p.role}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex-1 relative grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-1">
                  <h3 className="font-semibold mb-2">Visual Overview</h3>
                  <div className="bg-gray-800 rounded p-3 max-w-[420px]">
                    <EnhancedAttackAnimation
                      attackType={determineAttackType(session.scenarioId)}
                      isDetailed={false}
                      size="small"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <h3 className="font-semibold mb-2">Suggested Actions & Controls</h3>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    {/* Mode-specific quick controls */}
                    <div className="p-3 bg-gray-800 rounded">
                      {mode === 'mitm' && (
                        <div>
                          <div className="text-sm text-gray-400 mb-2">MitM quick actions</div>
                          <div className="flex gap-2 flex-wrap">
                            <button onClick={() => handleActionClick('sniff')} className="px-3 py-1 bg-cyber-neon-pink text-black rounded">Sniff</button>
                            <button onClick={() => handleActionClick('inject')} className="px-3 py-1 bg-amber-400 text-black rounded">Inject</button>
                            <button onClick={() => handleActionClick('arp_spoof')} className="px-3 py-1 bg-rose-500 text-white rounded">ARP Spoof</button>
                            <button onClick={() => handleActionClick('drop')} className="px-3 py-1 bg-gray-700 text-gray-200 rounded">Drop Packet</button>
                          </div>
                          <div className="mt-3 text-xs text-gray-400">Tip: use these to simulate traffic manipulation. Actions are recorded and shown in Recent Actions.</div>
                        </div>
                      )}

                      {mode === 'live' && (
                        <div>
                          <div className="text-sm text-gray-400 mb-2">Incident playbook</div>
                          <ul className="space-y-2">
                            {['Triage', 'Contain', 'Eradicate', 'Recover', 'Debrief'].map(step => (
                              <li key={step} className="flex items-center justify-between bg-gray-900 p-2 rounded">
                                <div>
                                  <div className="font-medium">{step}</div>
                                  <div className="text-xs text-gray-400">{step === 'Triage' ? 'Collect basic evidence and severity' : ''}</div>
                                </div>
                                <div>
                                  <button onClick={() => setTimelineState(prev => ({ ...prev, [step]: !prev[step] }))} className={`px-3 py-1 rounded ${timelineState[step] ? 'bg-cyber-neon-blue text-white' : 'bg-gray-800 text-gray-300'}`}>{timelineState[step] ? 'Done' : 'Mark'}</button>
                                </div>
                              </li>
                            ))}
                          </ul>
                          <div className="mt-3 text-xs text-gray-400">Use the playbook to guide the incident. Mark steps to show progress to teammates.</div>
                        </div>
                      )}

                      {mode === 'support' && (
                        <div>
                          <div className="text-sm text-gray-400 mb-2">Support tools</div>
                          <div className="flex gap-2">
                            <button onClick={() => setChatPrefill('Hello, I can help you secure your account. Can you confirm the last 4 digits of your phone?')} className="px-3 py-1 bg-cyan-600 text-white rounded">Prefill empathy</button>
                            <button onClick={() => setChatPrefill('Please do NOT click that link. I will send a secure reset link via this channel.')} className="px-3 py-1 bg-cyber-neon-pink text-black rounded">Warn user</button>
                          </div>
                          <div className="mt-3 text-xs text-gray-400">Support Chat mode focuses on communication – suggestions will prefill the chat composer.</div>
                        </div>
                      )}
                    </div>

                    <div>
                      <SuggestionsPanel
                        title={mode === 'support' ? 'Helpful Replies' : 'Smart Suggestions'}
                        suggestions={mode === 'support' ? [
                          { id: 's1', title: 'Calm Reassurance', description: 'Reassure user and gather minimal info', actionLabel: 'Send', exampleChat: 'I understand – let me help. What device are you using right now?' },
                          { id: 's2', title: 'Secure Link', description: 'Provide secure reset workflow', actionLabel: 'Send', exampleChat: 'I will send a secure reset link. Do you see the email from no-reply@secure?' }
                        ] : [
                          { id: 'a1', title: 'Quick Scan', description: 'Run a rapid port/service scan', actionLabel: 'Run' },
                          { id: 'a2', title: 'Isolate Host', description: 'Move host to quarantine VLAN', actionLabel: 'Isolate' }
                        ]}
                        onAction={(id) => {
                          // map suggestions to actions
                          if (id === 'a1') handleActionClick('scan');
                          if (id === 'a2') handleActionClick('isolate');
                          if (id === 's1') setChatPrefill('I understand – let me help. What device are you using right now?');
                          if (id === 's2') setChatPrefill('I will send a secure reset link. Do you see the email from no-reply@secure?');
                        }}
                        onPrefillChat={(text) => setChatPrefill(text)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Status and Terminal side-by-side */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-gray-900 rounded">
              <h3 className="font-semibold mb-2">Your Role</h3>
              <p className="mb-4">{role || 'Spectator (not joined)'}</p>

              <div className="space-y-4 mb-4">
                <RoleHintPanel
                  role="attacker"
                  phase={attackPhase}
                  suggestedActions={attackerSuggested}
                />
                <RoleHintPanel
                  role="defender"
                  phase={defenderPhase}
                  suggestedActions={defenderSuggested}
                />
              </div>
            </div>

            <div className="p-4 bg-gray-900 rounded relative">
              <div className="space-y-4">
                {mode === 'support' ? (
                  <div>
                    <h3 className="font-semibold mb-2">Support Chat</h3>
                    <div className="mb-2 text-xs text-gray-400">Compose helpful messages to guide the user. Use the suggestions to prefill.</div>
                    {/* Show room code and waiting state until both players join */}
                    <div className="mb-3 p-3 bg-gray-800 rounded">
                      <div className="flex items-center justify-between">
                        <div className="text-sm text-gray-300">Room Code</div>
                        <div className="font-mono text-lg tracking-wider text-cyber-neon-pink">{session.roomCode || '—'}</div>
                      </div>
                      {!bothRolesPresent && (
                        <div className="mt-2 text-xs text-yellow-300">Waiting for another participant to join. Share the room code above so a teammate can join.</div>
                      )}
                      {bothRolesPresent && (
                        <div className="mt-2 text-xs text-green-400">Both participants present – chat is enabled.</div>
                      )}
                    </div>
                    <ChatComposer initialText={chatPrefill} disabled={!bothRolesPresent} onSend={async (text) => {
                      try {
                        // For demo: record chat as an action so it appears in recent actions
                        await multiplayerService.recordAction(session._id, 'support_message', { text });
                      } catch (e) {
                        console.error('Failed to send support message', e);
                        setError('Failed to send message');
                      }
                    }} />
                  </div>
                ) : (
                  <div className="h-56 md:h-80">
                    <EvidenceTerminal
                      sessionId={session._id}
                      role={participant?.role || selectedRole || 'attacker'}
                      scenario={session.scenarioId}
                      disabled={!bothRolesPresent}
                      roomCode={session.roomCode}
                      waitingForPlayer={!bothRolesPresent && !!participant}
                      participantName={participant?.userId?.username || participant?.userId}
                      onAction={async (actionType, data) => {
                        if (!bothRolesPresent) {
                          setError('Waiting for the other player to join before you can act.');
                          return;
                        }
                        if (!session || !session._id || !participant) {
                          setError('You must join the session to execute commands that affect the operation.');
                          return;
                        }
                        try {
                          await multiplayerService.recordAction(session._id, actionType, data);
                        } catch (err) {
                          console.error('Failed to record action:', err);
                          setError('Failed to record action');
                        }
                      }}
                      onScoreUpdate={updateScore}
                    />
                  </div>
                )}
              </div>
              
              {/* Waiting overlay for Support Chat mode */}
              {mode === 'support' && !bothRolesPresent && participant && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm rounded-lg flex items-center justify-center pointer-events-none z-10">
                  <div
                    style={{
                      background: 'rgba(40, 30, 0, 0.98)',
                      color: '#ffe066',
                      padding: '24px 32px',
                      borderRadius: '16px',
                      fontFamily: 'monospace',
                      fontSize: '1.1rem',
                      boxShadow: '0 2px 24px 0 #000',
                      border: '2px solid #ffe066',
                      minWidth: '340px',
                      maxWidth: '90vw',
                      textAlign: 'center',
                    }}
                  >
                    <div style={{fontWeight: 'bold', fontSize: '1.2rem', marginBottom: '8px'}}>Waiting for another player to join</div>
                    <div style={{fontSize: '1rem', marginBottom: '10px'}}>Share this room code with your teammate:</div>
                    <div style={{
                      display: 'inline-block',
                      background: '#222',
                      color: '#7fe3ff',
                      padding: '10px 24px',
                      borderRadius: '8px',
                      fontFamily: 'monospace',
                      fontSize: '1.3rem',
                      letterSpacing: '0.18em',
                      border: '2px solid #ff2fa0',
                      marginBottom: '10px',
                      wordBreak: 'break-all',
                      maxWidth: '100%',
                    }}>{session.roomCode || '—'}</div>
                    <div style={{fontSize: '0.95rem', color: '#ffe066', marginTop: '8px'}}>Session will start automatically when both roles are present.</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Recent actions below */}
          <div className="mt-4">
            <h3 className="font-semibold mb-2">Recent Actions</h3>
            <div className="space-y-2">
              {(session.participants || [])
                .flatMap((p: any) => (p.actions || [])
                .map((a: any) => ({ ...a, actor: p.userId?.username || p.userId })))
                .slice(-20)
                .reverse()
                .map((a: any, i: number) => (
                  <div key={i} className="p-2 bg-gray-800 rounded">
                    <div className="text-sm text-gray-300">
                      <strong>{session.participants.find(p => (p.userId?.username || p.userId) === a.actor)?.role} ({a.actor})</strong>
                      <span className="text-xs text-gray-400 ml-2">{a.type}</span>
                    </div>
                    <div className="text-xs text-gray-400">
                      {a.timestamp ? new Date(a.timestamp).toLocaleTimeString() : ''} {a.data?.info}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </Card>

        {/* Role Onboarding Modal */}
        {participant && (
          <RoleOnboardingModal
            role={participant.role}
            isOpen={showOnboarding}
            onClose={() => setShowOnboarding(false)}
          />
        )}
      </div>
    );
  }

  // Session list view
  return (
    <div className="container mx-auto px-4 py-8">
      <Card className="mb-8">
        <h2 className="text-2xl font-bold mb-4">Multiplayer Simulation</h2>
        
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded p-3 mb-4 text-red-500">
            {error}
          </div>
        )}

        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">Select Role</label>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="w-full p-2 bg-gray-800 border border-gray-700 rounded"
          >
            <option value="">Choose a role...</option>
            <option value="attacker">Attacker</option>
            <option value="defender">Defender</option>
          </select>
        </div>

        <Button
          onClick={handleCreateSession}
          disabled={!selectedRole}
          className="w-full mb-4"
        >
          Create New Session
        </Button>

        <div className="flex justify-between items-center mb-4">
          <p className="text-sm text-gray-400">Or join an existing session using a room code.</p>
          <Button onClick={async () => {
            if (!selectedRole) {
              setError('Please select a role before joining by code.');
              return;
            }
            const code = window.prompt('Enter room code to join:');
            if (code === null) return;
            try {
              setLoading(true);
              const session = await multiplayerService.joinByCode(code.trim(), selectedRole);
              navigate(`/multiplayer/session/${session._id}`);
            } catch (err) {
              setError('No such session exists with that code');
            } finally {
              setLoading(false);
            }
          }} disabled={!selectedRole} variant="secondary">Join by Code</Button>
        </div>

        {availableSessions.length > 0 ? (
          <div>
            <h3 className="text-xl font-semibold mb-4">Available Sessions</h3>
            <div className="space-y-4">
              {availableSessions.map((session: any) => (
                <Card key={session._id} className="p-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">{session.scenarioId.title}</p>
                      <p className="text-sm text-gray-400">
                        Players: {session.participants.length}/{session.maxParticipants}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-center text-gray-400">No available sessions found</p>
        )}
      </Card>
    </div>
  );
};

export default MultiplayerSimulationScreen;