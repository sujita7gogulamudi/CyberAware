import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { multiplayerService } from '../../services/multiplayerService';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Loader from '../ui/Loader';

interface MultiplayerSessionProps {
  sessionId?: string;
  onCreateSession?: (role: string) => void;
}

const MultiplayerSimulationScreen: React.FC<MultiplayerSessionProps> = ({ sessionId, onCreateSession }) => {
  const [availableSessions, setAvailableSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!sessionId) {
      loadAvailableSessions();
    }
  }, [sessionId]);

  const loadAvailableSessions = async () => {
    try {
      const sessions = await multiplayerService.getAvailableSessions();
      setAvailableSessions(sessions);
    } catch (err) {
      setError('Failed to load available sessions');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSession = async () => {
    if (!selectedRole) {
      setError('Please select a role');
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
      setError('Please select a role');
      return;
    }

    try {
      setLoading(true);
      await multiplayerService.joinSession(sessionId, selectedRole);
      navigate(`/simulation/${sessionId}`);
    } catch (err) {
      setError('Failed to join session');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader message="Loading multiplayer sessions..." />;
  }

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
                    <Button
                      onClick={() => handleJoinSession(session._id)}
                      disabled={!selectedRole}
                      variant="secondary"
                    >
                      Join Session
                    </Button>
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