// FIX: Define IconName here to break circular dependency with Icon.tsx
export type IconName =
  | 'shield'
  | 'target'
  | 'email'
  | 'sms'
  | 'qr'
  | 'social'
  | 'arrow-right'
  | 'alert'
  | 'check'
  | 'close'
  | 'info'
  | 'scan'
  | 'user'
  | 'header'
  | 'refresh'
  | 'dashboard'
  | 'chat-bubble'
  | 'trophy'
  | 'chart-bar'
  | 'submit'
  | 'flag'
  | 'wifi'
  | 'ransomware'
  | 'server'
  | 'terminal'
  | 'sun'
  | 'moon'
  | 'browser-window'
  | 'brain'
  | 'activity'
  | 'book'
  | 'code'
  | 'eye'
  | 'users'
  | 'swords'
  | 'plus-circle'
  | 'arrow-left'
  | 'key'
  | 'link'
  | 'alert-triangle'
  | 'check-circle'
  | 'chevron-right'
  | 'rocket';


// App state management
export enum AppState {
    HOME = 'HOME',
    SIMULATION = 'SIMULATION',
    MULTIPLAYER = 'MULTIPLAYER',
    RESULTS = 'RESULTS',
    DASHBOARD = 'DASHBOARD',
    THREAT_INTEL = 'THREAT_INTEL',
}

// Multiplayer types
export enum MultiplayerRole {
    ATTACKER = 'attacker',
    DEFENDER = 'defender',
}

export interface MultiplayerAction {
    type: string;
    timestamp: Date;
    data: any;
}

export interface MultiplayerParticipant {
    userId: string | { _id?: string; username?: string };
    role: MultiplayerRole;
    joinedAt: Date;
    score: number;
    actions: MultiplayerAction[];
}

export interface MultiplayerSession {
    _id: string;
    // scenarioId may be populated with a scenario document when returned from the server
    scenarioId: string | { _id?: string; name?: string; title?: string };
    status: 'waiting' | 'in-progress' | 'completed';
    participants: MultiplayerParticipant[];
    maxParticipants: number;
    createdAt: Date;
    completedAt?: Date;
    scenarioConfig: {
        timeLimit?: number;
        roles: {
            name: string;
            description: string;
            objectives: string[];
        }[];
    };
}

// Simulation types
export enum SimulationType {
    EMAIL = 'EMAIL',
    SMS = 'SMS',
    QR = 'QR',
    SOCIAL = 'SOCIAL',
    CHAT_SCAM = 'CHAT_SCAM',
    MITM = 'MITM',
    INCIDENT_RESPONSE = 'INCIDENT_RESPONSE',
    RANSOMWARE = 'RANSOMWARE',
    BITB = 'BITB',
    MULTIPLAYER = 'MULTIPLAYER',
}

export enum Difficulty {
    EASY = 'EASY',
    MEDIUM = 'MEDIUM',
    ADVANCED = 'ADVANCED',
}

export interface SimulationSettings {
    type: SimulationType;
    difficulty: Difficulty;
}

// Content types for different simulations
export interface EmailContent {
    subject: string;
    sender: string;
    time: string;
    body: string; // HTML content
}

export interface SmsContent {
    sender: string;
    time: string;
    body: string; // Text content with potential HTML links
}

export interface QrContent {
    context: string;
    destinationUrl: string; // The URL the QR code points to
}

export interface SocialMediaContent {
    platform: string;
    username: string;
    timestamp: string;
    postBody: string; // Text/HTML content of the post
}

export interface ChatScamContent {
    persona: string;
    messages: { author: 'user' | 'bot'; text: string }[];
}

export interface MitmContent {
    scenarioTitle: string;
    networkScanResults: string[];
    targetNetwork: string;
    victimWebsite: string;
    phishingServerIp: string;
    commands: {
        id: 'scan' | 'setup' | 'spoof';
        command: string; // Full command to be typed e.g. "scan_networks"
        description: string;
        output: string[]; // Lines of output for the terminal
    }[];
    victimActions: {
        trigger: 'connect' | 'browse' | 'login';
        description: string;
        victimInfo: { // Victim credentials
            user: string;
            pass: string;
        }
    }[];
    capturedLogTemplate: string[]; // Template for the final log, with {{USER}} and {{PASS}}
}


export interface IncidentResponseContent {
    briefing: string;
    totalTime: number; // Total seconds for the scenario
    attackerGoal: string;
    
    // New strategic gameplay properties
    initialActionPoints: number;
    maxActionPoints: number;
    actionPointsPerTick: number; // AP regenerated every few seconds
    maxThreatLevel: number;
    threatIncreasePerTick: number; // Threat increase for unhandled events
    
    networkAssets: {
        id: string;
        ip: string;
        name: string;
    }[];
    events: {
        id: string; // Unique ID for this event
        description: string;
        evidence: {
            type: 'log' | 'process' | 'ip_traffic';
            value: string;
        };
        timeToNextEvent: number; // seconds
        threatIncrease: number; // Immediate threat increase when this event occurs
        isCritical?: boolean; // If true, this is a high-priority event
    }[];
    remediationActions: {
        id: string; // Unique ID for this action
        counterMeasuresEventId: string; // Which event ID this action counters
        action: 'isolate_host' | 'block_ip' | 'kill_process';
        target: string; // The value from the evidence (e.g., an IP or process ID)
        description: string;
        actionPointCost: number; // How many AP it costs to use
        threatDecrease: number; // How much threat is reduced on successful use
    }[];
}

export interface RansomwareContent {
    desktopFiles: {
        id: string;
        name: string;
        icon: 'file' | 'folder' | 'executable';
    }[];
    ransomNote: {
        timer: string;
        title: string;
        body: string;
        bitcoinAddress: string;
    };
}

// ADD: Add new BitbContent interface
export interface BitbContent {
    // UPDATE: Add isFakePopup to distinguish between real and fake popups
    isFakePopup: boolean;
    parentPageUrl: string;
    parentPageContent: string; // HTML for the background page
    promptText: string; // Text for the button that triggers the fake popup
    fakeWindowTitle: string;
    fakeWindowUrl: string;
    loginProvider: 'Google' | 'Microsoft' | 'Okta';
    username: string; // Pre-filled username
    // UPDATE: Add advanced properties for expert-level simulations
    canBeDraggedOutOfFrame?: boolean; // Can be true for fakes to act as a red herring
    expertClue?: {
      type: 'selectable-url' | 'non-resizable' | 'focus-escape';
      description: string; // Explanation of the expert-level giveaway
    };
}


// A single red flag within a scenario
export interface RedFlag {
    id: string; // e.g., 'sender-address', 'urgent-tone', 'suspicious-link'
    description: string;
}

// Analysis tools and results
export type AnalysisTool = 'scan_link' | 'check_sender' | 'inspect_headers';

export interface ToolResult {
    tool: AnalysisTool;
    result: string;
}

// The core simulation scenario object
export interface SimulationScenario {
    scenarioId?: string;
    id?: string;
    type: SimulationType;
    isPhishing: boolean;
    // UPDATE: Add BitbContent to the content union type
    content: EmailContent | SmsContent | QrContent | SocialMediaContent | ChatScamContent | MitmContent | IncidentResponseContent | RansomwareContent | BitbContent;
    redFlags: RedFlag[]; // All potential red flags
    analysis: {
        scan_link?: string;
        check_sender?: string;
        inspect_headers?: string;
        explanation: string; // Overall explanation revealed at the end
    };
    availableTools: AnalysisTool[];
}

// Result of a user's interaction with a scenario
export interface ScenarioResult {
    scenario: SimulationScenario;
    selectedFlagIds: string[];
    isCorrect: boolean; // Did the user correctly identify it as phishing or safe?
    score?: number; // Points earned in this scenario
    maxPossibleScore?: number; // Maximum points possible for this scenario
}

// Frontend multiplayer scenario descriptor (from server)
export interface MultiplayerScenario {
    _id?: string;
    name: string;
    description?: string;
    type?: string;
    difficulty?: 'EASY' | 'MEDIUM' | 'ADVANCED';
    scenarioConfig: {
        timeLimit?: number;
        roles: {
            name: string;
            description: string;
            objectives: string[];
        }[];
    };
}

// Interface for tracking user attempts with detailed information
export interface UserAttempt {
    vector: SimulationType;
    correct: boolean;
    timestamp: number;
    score: number;
    maxPossibleScore: number;
    selectedFlags: string[];
    totalFlags: number;
}

// User statistics
export interface UserStats {
    score: number; // ADDED: For gamification/scoring
    totalScenarios: number;
    correctScenarios: number;
    streaks: {
        current: number;
        max: number;
    };
    performanceByType: {
        [key in SimulationType]?: {
            correct: number;
            total: number;
        };
    };
    history: UserAttempt[]; // ADDED: For detailed analytics over time
}