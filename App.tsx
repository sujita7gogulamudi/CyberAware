
import React, { useState, useCallback, useEffect } from 'react';
import { AppState, SimulationScenario, SimulationSettings, ScenarioResult, UserStats, Difficulty } from './types';
import HomeScreen from './components/screens/HomeScreen';
import SimulationScreen from './components/screens/SimulationScreen';
import ResultsScreen from './components/screens/ResultsScreen';
import DashboardScreen from './components/screens/DashboardScreen';
import ThreatIntelScreen from './components/screens/ThreatIntelScreen';
import { getScenarios } from './services/simulationService';
import * as userService from './services/userService';
import Loader from './components/ui/Loader';
import { Icon } from './components/ui/Icon';
import Button from './components/ui/Button';
import ThemeToggle from './components/ui/ThemeToggle';

const TOTAL_QUESTIONS = 5;

const App: React.FC = () => {
    const [appState, setAppState] = useState<AppState>(AppState.HOME);
    const [settings, setSettings] = useState<SimulationSettings | null>(null);
    const [scenarios, setScenarios] = useState<SimulationScenario[]>([]);
    const [results, setResults] = useState<ScenarioResult[]>([]);
    const [userStats, setUserStats] = useState<UserStats>(userService.getUser());
    const [currentScenarioIndex, setCurrentScenarioIndex] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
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

    useEffect(() => {
        // Load user stats on initial app load
        setUserStats(userService.getUser());
    }, []);

    const startSimulation = useCallback((simSettings: SimulationSettings) => {
        setIsLoading(true);
        setError(null);
        setSettings(simSettings);
        setResults([]);
        setCurrentScenarioIndex(0);

        // Use a short timeout to make the transition feel deliberate and smooth
        setTimeout(() => {
            (async () => {
                try {
                    const scenarios = await getScenarios(simSettings.type, TOTAL_QUESTIONS);
                    if (!Array.isArray(scenarios) || scenarios.length === 0) {
                        throw new Error(`No scenarios available for the selected type: ${simSettings.type}.`);
                    }
                    setScenarios(scenarios);
                    setAppState(AppState.SIMULATION);
                } catch (err) {
                    console.error(err);
                    let errorMessage = 'Failed to load simulation scenarios. The selected module might not be available.';
                    if (err instanceof Error) {
                        errorMessage = err.message;
                    }
                    setError(errorMessage);
                    setAppState(AppState.HOME);
                } finally {
                    setIsLoading(false);
                }
            })();
        }, 500);
    }, []);

    const handleScenarioComplete = (result: ScenarioResult) => {
        const newResults = [...results, result];
        setResults(newResults);
        const updatedStats = userService.updateUserStats(result);
        setUserStats(updatedStats);

        if (currentScenarioIndex < scenarios.length - 1) {
            setCurrentScenarioIndex(prev => prev + 1);
        } else {
            setAppState(AppState.RESULTS);
        }
    };

    const restart = () => {
        setAppState(AppState.HOME);
        setScenarios([]);
        setResults([]);
        setCurrentScenarioIndex(0);
        setSettings(null);
        setError(null);
    };

    const goToDashboard = () => setAppState(AppState.DASHBOARD);
    const goToHome = () => setAppState(AppState.HOME);
    const goToThreatIntel = () => setAppState(AppState.THREAT_INTEL);

    const renderContent = () => {
        if (isLoading) {
            return <Loader message="Initializing simulation..." />;
        }
        
        if(error) {
            return (
                 <div className="flex flex-col items-center justify-center h-screen text-center p-4">
                    <Icon name="alert" className="w-16 h-16 text-red-500 mb-4" />
                    <h2 className="text-2xl font-bold text-brand-light mb-2">An Error Occurred</h2>
                    <p className="text-brand-subtle max-w-md mb-6">{error}</p>
                    <Button onClick={restart} variant="secondary">
                        Return to Home
                    </Button>
                 </div>
            );
        }

        switch (appState) {
            case AppState.SIMULATION: {
                const currentScenario = scenarios[currentScenarioIndex];
                if (!currentScenario) {
                    return <Loader message="Loading next scenario..." />;
                }
                return (
                    <SimulationScreen
                        scenario={currentScenario}
                        onComplete={handleScenarioComplete}
                        currentQuestion={currentScenarioIndex + 1}
                        totalQuestions={TOTAL_QUESTIONS}
                        key={currentScenarioIndex}
                    />
                );
            }
            case AppState.RESULTS:
                return <ResultsScreen results={results} onRestart={restart} onShowDashboard={goToDashboard} />;
            case AppState.DASHBOARD:
                return <DashboardScreen stats={userStats} onBack={goToHome} />;
            case AppState.THREAT_INTEL:
                return <ThreatIntelScreen onBack={goToHome} />;
            case AppState.HOME:
            default:
                return <HomeScreen onStart={startSimulation} onShowDashboard={goToDashboard} onShowThreatIntel={goToThreatIntel} />;
        }
    };

    return (
        <div className="min-h-screen bg-brand-primary font-sans flex flex-col items-center justify-center p-4 transition-colors duration-300">
             <ThemeToggle theme={theme} onToggle={toggleTheme} />
             {renderContent()}
        </div>
    );
};

export default App;