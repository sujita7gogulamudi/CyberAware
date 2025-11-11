import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { multiplayerService } from '../../services/multiplayerService';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Loader from '../ui/Loader';
import EnhancedAttackAnimation from '../ui/EnhancedAttackAnimation';
import ChatComposer from '../ui/ChatComposer';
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
          <h2 className="text-2xl font-bold mb-2">Operation: {session.scenarioId?.name || session.scenarioId?.title || 'Multiplayer'}</h2>
          <p className="text-sm text-gray-400 mb-4">Status: {session.status}</p>

          {/* Participants at top with compact visual overview */}
          <div className="mb-4">
            <div className="p-4 bg-gray-900 rounded flex items-start gap-4">
              <div className="w-56">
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

              <div className="flex-1 relative">
                <h3 className="font-semibold mb-2">Visual Overview</h3>
                <div className="bg-gray-800 rounded p-3">
                  <EnhancedAttackAnimation
                    attackType={determineAttackType(session.scenarioId)}
                    isDetailed={false}
                  />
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

            <div className="p-4 bg-gray-900 rounded">
              <div className="space-y-4">
                

                <div className="h-80">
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
              </div>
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

          {/* Removed duplicate visual overview and recent actions - these are shown above/below once to avoid redundancy */}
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
                    {/* Per-session join button removed. Use the global Join by Code button above. */}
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