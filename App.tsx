import React, { useState, useCallback, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { SimulationScenario, SimulationSettings, ScenarioResult, UserStats, SimulationType, Difficulty } from './types';
import HomeScreen from './components/screens/HomeScreen';
import LoginScreen from './components/screens/LoginScreen';
import SimulationScreen from './components/screens/SimulationScreen';
import ResultsScreen from './components/screens/ResultsScreen';
import DashboardScreen from './components/screens/DashboardScreen';
import ThreatIntelScreen from './components/screens/ThreatIntelScreen';
import ChatbotScreen from './components/screens/ChatbotScreen';
import MultiplayerScreen from './components/screens/MultiplayerScreen';
import MultiplayerSimulationScreen from './components/screens/MultiplayerSimulationScreen';
import { getScenarios } from './services/simulationService';
import * as userService from './services/userService';
import Loader from './components/ui/Loader';
import { Icon } from './components/ui/Icon';
import Button from './components/ui/Button';
import ThemeToggle from './components/ui/ThemeToggle';
import { AuthProvider, useAuth } from './contexts/AuthContext';

const TOTAL_QUESTIONS = 5;

const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
    const { isAuthenticated } = useAuth();
    const location = useLocation();

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return children;
};

const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [theme, setTheme] = useState<'light' | 'dark'>(() =>
        document.documentElement.classList.contains('dark') ? 'dark' : 'light'
    );

    const toggleTheme = useCallback(() => {
        setTheme(prevTheme => {
            const newTheme = prevTheme === 'light' ? 'dark' : 'light';
            localStorage.setItem('theme', newTheme);
            if (newTheme === 'dark') {
                document.documentElement.classList.add('dark');
            } else {
                document.documentElement.classList.remove('dark');
            }
            return newTheme;
        });
    }, []);

    return (
        <div className="min-h-screen bg-brand-primary font-sans flex flex-col items-center justify-center p-4 transition-colors duration-300">
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
            {children}
        </div>
    );
};

const SimulationRoute: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [scenarios, setScenarios] = useState<SimulationScenario[]>([]);
    const [results, setResults] = useState<ScenarioResult[]>([]);
    const [currentScenarioIndex, setCurrentScenarioIndex] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [userStats, setUserStats] = useState<UserStats>(userService.getUser());

    useEffect(() => {
        const loadScenarios = async () => {
            setIsLoading(true);
            try {
                const settings = location.state?.settings || { type: SimulationType.EMAIL, difficulty: Difficulty.EASY };
                const newScenarios = await getScenarios(settings.type, TOTAL_QUESTIONS);
                setScenarios(newScenarios);
            } catch (err) {
                console.error(err);
                setError('Failed to load scenarios');
                navigate('/');
            } finally {
                setIsLoading(false);
            }
        };
        loadScenarios();
    }, [navigate]);

    const handleScenarioComplete = async (result: ScenarioResult) => {
        const newResults = [...results, result];
        setResults(newResults);

        try {
            const updatedStats = await userService.updateUserStats(result);
            setUserStats(updatedStats);
            const serverStats = await userService.fetchUserStats();
            setUserStats(serverStats);
        } catch (error) {
            console.error('Failed to update stats:', error);
            const localStats = userService.updateLocalStats(result);
            setUserStats(localStats);
        }

        if (currentScenarioIndex < scenarios.length - 1) {
            setCurrentScenarioIndex(prev => prev + 1);
        } else {
            // When finished, navigate to results and pass the results so ResultsScreen can render them
            navigate('/results', { state: { results: newResults } });
        }
    };

    if (isLoading) {
        return <Loader message="Loading simulation..." />;
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center h-screen text-center p-4">
                <Icon name="alert" className="w-16 h-16 text-red-500 mb-4" />
                <h2 className="text-2xl font-bold text-brand-light mb-2">An Error Occurred</h2>
                <p className="text-brand-subtle max-w-md mb-6">{error}</p>
                <Button onClick={() => navigate('/')} variant="secondary">
                    Return to Home
                </Button>
            </div>
        );
    }

    const currentScenario = scenarios[currentScenarioIndex];
    if (!currentScenario) {
        return <Loader message="Loading next scenario..." />;
    }

    return (
        <div className="w-full max-w-7xl">
            <SimulationScreen
                scenario={currentScenario}
                onComplete={handleScenarioComplete}
                currentQuestion={currentScenarioIndex + 1}
                totalQuestions={TOTAL_QUESTIONS}
                key={currentScenarioIndex}
            />
        </div>
    );
};

const ScreenWrapper: React.FC = () => {
    const navigate = useNavigate();
    const [userStats, setUserStats] = useState<UserStats>(userService.getUser());

    useEffect(() => {
        const loadUserStats = async () => {
            try {
                const stats = await userService.fetchUserStats();
                setUserStats(stats);
            } catch (error) {
                console.error('Failed to fetch user stats:', error);
            }
        };
        loadUserStats();
    }, []);

    const handleStartSimulation = (settings: SimulationSettings) => {
        if (settings.type === SimulationType.MULTIPLAYER) {
            navigate('/multiplayer');
        } else {
            navigate('/simulation', { state: { settings } });
        }
    };

    return (
        <Routes>
            <Route path="/login" element={<LoginScreen />} />
            <Route path="/" element={
                <PrivateRoute>
                    <HomeScreen
                        onStart={handleStartSimulation}
                        onShowDashboard={() => navigate('/dashboard')}
                        onShowThreatIntel={() => navigate('/threat-intel')}
                        onShowChatbot={() => navigate('/chatbot')}
                    />
                </PrivateRoute>
            } />
            <Route path="/dashboard" element={
                <PrivateRoute>
                    <DashboardScreen
                        stats={userStats}
                        onBack={() => navigate('/')}
                    />
                </PrivateRoute>
            } />
            <Route path="/simulation" element={
                <PrivateRoute>
                    <SimulationRoute />
                </PrivateRoute>
            } />
            <Route path="/results" element={
                <PrivateRoute>
                    <ResultsRoute />
                </PrivateRoute>
            } />
            <Route path="/threat-intel" element={
                <PrivateRoute>
                    <ThreatIntelScreen
                        onBack={() => navigate('/')}
                    />
                </PrivateRoute>
            } />
            <Route path="/chatbot" element={
                <PrivateRoute>
                    <ChatbotScreen
                        onBack={() => navigate('/')}
                    />
                </PrivateRoute>
            } />
            <Route path="/multiplayer" element={
                <PrivateRoute>
                    <MultiplayerScreen />
                </PrivateRoute>
            } />
            <Route path="/multiplayer/:sessionId" element={
                <PrivateRoute>
                    <MultiplayerSimulationScreen />
                </PrivateRoute>
            } />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
};

const ResultsRoute: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const results: ScenarioResult[] = location.state?.results || [];
    useEffect(() => {
        // After landing on results, refresh the cached user stats so Dashboard picks up updates
        (async () => {
            try {
                const updated = await userService.fetchUserStats();
                localStorage.setItem('cyberAwareUser', JSON.stringify(updated));
            } catch (e) {
                // ignore
            }
        })();
    }, []);

    return (
        <ResultsScreen
            results={results}
            onRestart={() => navigate('/')}
            onShowDashboard={() => navigate('/dashboard')}
        />
    );
};

const App: React.FC = () => {
    return (
        <AuthProvider>
            <MainLayout>
                <ScreenWrapper />
            </MainLayout>
        </AuthProvider>
    );
};

export default App;
