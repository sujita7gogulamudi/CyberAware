
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface CommandInfo {
  description: string;
  examples: string[];
  phase: string;
  impact: string;
  hint: string;
}

interface CommandResult {
  command: string;
  output: string[];
  timestamp: Date;
  type: 'success' | 'error' | 'info' | 'warning';
}

interface EvidenceTerminalProps {
  role: 'attacker' | 'defender';
  sessionId: string;
  scenario?: any;
  onAction: (actionType: string, data: any) => Promise<void>;
  onScoreUpdate: (delta: number) => Promise<void>;
  results?: Array<{ tool: string; result: string }>; // optional evidence/tool results to show
  disabled?: boolean;
  roomCode?: string;
  waitingForPlayer?: boolean;
  participantName?: string;
}

interface Suggestion {
  command: string;
  info: CommandInfo;
}

const DEFENDER_COMMANDS = {
  'monitor': {
    description: 'Start network traffic monitoring',
    examples: ['monitor', 'monitor --interface eth0'],
    phase: 'initial',
    impact: 'Enables real-time traffic analysis',
    hint: 'Use this command first to establish baseline network behavior'
  },
  'analyze': {
    description: 'Analyze suspicious packets',
    examples: ['analyze packet_123', 'analyze --last-minute'],
    phase: 'investigation',
    impact: 'Identifies potential threats',
    hint: 'Run after detecting suspicious activity in monitoring'
  },
  'block': {
    description: 'Block an IP address',
    examples: ['block 192.168.1.100', 'block --range 192.168.1.0/24'],
    phase: 'response',
    impact: 'Prevents further access from threat',
    hint: 'Use when malicious activity is confirmed'
  },
  'scan': {
    description: 'Scan for rogue access points',
    examples: ['scan wifi', 'scan --deep'],
    phase: 'investigation',
    impact: 'Detects unauthorized network devices',
    hint: 'Regular scanning helps identify new threats'
  },
  'tcpdump': {
    description: 'Capture detailed network traffic',
    examples: ['tcpdump port 80', 'tcpdump host 192.168.1.100'],
    phase: 'investigation',
    impact: 'Provides in-depth traffic analysis',
    hint: 'Use for detailed packet inspection'
  },
  'trace': {
    description: 'Trace network path',
    examples: ['trace 192.168.1.100', 'trace --reverse'],
    phase: 'investigation',
    impact: 'Maps traffic flow through network',
    hint: 'Helps identify traffic routing anomalies'
  },
  'help': {
    description: 'Show available commands',
    examples: ['help', 'help block'],
    phase: 'any',
    impact: 'Provides command guidance',
    hint: 'Type help <command> for specific examples'
  }
};

const ATTACKER_COMMANDS = {
  'scan': {
    description: 'Network reconnaissance',
    examples: ['scan 192.168.1.0/24', 'scan --stealth'],
    phase: 'initial',
    impact: 'Identifies potential targets',
    hint: 'Start with a scan to map the network'
  },
  'spoof': {
    description: 'ARP spoofing attack',
    examples: ['spoof 192.168.1.100', 'spoof --gateway'],
    phase: 'access',
    impact: 'Redirects network traffic',
    hint: 'Use after identifying target IP'
  },
  'deploy': {
    description: 'Deploy rogue access point',
    examples: ['deploy fake-ap', 'deploy --clone target-ssid'],
    phase: 'access',
    impact: 'Creates malicious network entry point',
    hint: 'Deploy after scanning for existing networks'
  },
  'inject': {
    description: 'Inject malicious packets',
    examples: ['inject --payload standard', 'inject --custom payload.txt'],
    phase: 'attack',
    impact: 'Executes payload delivery',
    hint: 'Use after establishing network position'
  },
  'intercept': {
    description: 'Intercept specific traffic',
    examples: ['intercept --port 80', 'intercept --ssl'],
    phase: 'attack',
    impact: 'Captures sensitive data',
    hint: 'Target specific services or protocols'
  },
  'exfiltrate': {
    description: 'Extract sensitive data',
    examples: ['exfiltrate --quiet', 'exfiltrate --compress'],
    phase: 'final',
    impact: 'Transfers captured data',
    hint: 'Use after successful interception'
  },
  'help': {
    description: 'Show available commands',
    examples: ['help', 'help scan'],
    phase: 'any',
    impact: 'Provides command guidance',
    hint: 'Type help <command> for specific examples'
  }
};

const EvidenceTerminal: React.FC<EvidenceTerminalProps> = ({ role, sessionId, scenario, onAction, onScoreUpdate, results, disabled = false, roomCode, waitingForPlayer, participantName }) => {
  const [command, setCommand] = useState('');
  const [history, setHistory] = useState<CommandResult[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [suggestionIndex, setSuggestionIndex] = useState(-1);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const terminalRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [recentActions, setRecentActions] = useState<any[]>([]);
  const commands = role === 'attacker' ? ATTACKER_COMMANDS : DEFENDER_COMMANDS;
  
  // Filter suggestions based on current input
  const suggestions: Suggestion[] = Object.entries(commands)
    .filter(([cmd]) => cmd.startsWith(command.toLowerCase()) && command.length > 0)
    .map(([cmd, info]) => ({ command: cmd, info: info as CommandInfo }));

  // Show current phase suggestions and hints when no command is typed
  const phaseSuggestions = command.length === 0 ? Object.entries(commands)
    .filter(([_, info]) => (info as CommandInfo).phase === 'initial' || (info as CommandInfo).phase === 'any')
    .map(([cmd, info]) => ({ command: cmd, info: info as CommandInfo }))
    : [];
  
  // Auto-scroll to bottom when new content is added
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [history]);

  // If external results are provided (from Toolkit), add them to history
  useEffect(() => {
    if (!results || results.length === 0) return;
    const converted: CommandResult[] = results.map(r => ({
      command: r.tool,
      output: Array.isArray(r.result) ? r.result : [r.result.toString()],
      timestamp: new Date(),
      type: 'info'
    }));
    setHistory(prev => [...prev, ...converted]);
  }, [results]);

  // Process action feed into terminal-style output
  useEffect(() => {
    const actionCommands: CommandResult[] = recentActions.map((action: any) => {
      let output: string[] = [];
      const timestamp = new Date(action.timestamp);

      switch (action.type) {
        case 'mitm_start':
          output = [
            '[+] Initiating MITM attack...',
            '[+] ARP poisoning started',
            `[+] Intercepting traffic between ${action.data?.target} and gateway`
          ];
          break;
        case 'packet_captured':
          output = [
            `[+] Captured packet from ${action.data?.source}`,
            `[+] Protocol: ${action.data?.protocol}`,
            `[+] Content length: ${action.data?.length} bytes`,
            action.data?.sensitive ? '[!] Contains sensitive data' : ''
          ].filter(Boolean);
          break;
        case 'rogue_ap_detected':
          output = [
            '[!] WARNING: Rogue access point detected',
            `[!] SSID: ${action.data?.ssid}`,
            `[!] Signal strength: ${action.data?.signal}`,
            '[!] Possible evil twin attack'
          ];
          break;
        case 'traffic_analysis':
          output = [
            '[*] Traffic analysis results:',
            `[*] Suspicious connections: ${action.data?.suspicious}`,
            `[*] Blocked packets: ${action.data?.blocked}`,
            `[*] Anomaly score: ${action.data?.anomalyScore}`
          ];
          break;
        default:
          if (action.data?.info) {
            output = [action.data.info];
          }
      }

      return {
        command: action.type,
        output,
        timestamp,
        type: action.type.includes('attack') || action.type.includes('compromise') ? 'error' : 'info'
      };
    });

    setHistory(prev => [...prev, ...actionCommands]);
  }, [recentActions]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCommand(val);
    // only show suggestions when user has typed something
    setShowSuggestions(val.length > 0);
    setSuggestionIndex(-1);
  };

  const handleCommand = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    const key = e.key as 'Tab' | 'Enter' | 'ArrowUp' | 'ArrowDown';
    if (key === 'Tab' && suggestions.length > 0) {
      e.preventDefault();
      const newIndex = suggestionIndex === suggestions.length - 1 ? 0 : suggestionIndex + 1;
      setSuggestionIndex(newIndex);
      setCommand(suggestions[newIndex].command);
    } else if (key === 'Enter' && command.trim()) {
      e.preventDefault();

      // Add command to history
      const newCommand: CommandResult = {
        command: command.trim(),
        output: [],
        timestamp: new Date(),
        type: 'info'
      };

      let output: string[] = [];
      const cmd = command.trim().toLowerCase();

      // Command processing with context-aware feedback
      const cmdBase = cmd.split(' ')[0];
      const cmdInfo = commands[cmdBase] as CommandInfo;
      
      if (cmd === 'help') {
        output = [
          '[*] Available commands for your role:',
          ...Object.entries(commands).map(([cmd, info]) => {
            const cmdInfo = info as CommandInfo;
            return `${cmd.padEnd(15)} - ${cmdInfo.description} (${cmdInfo.phase} phase)`;
          }),
          '',
          '[*] Tips:',
          '    - Use Tab for command completion',
          '    - Type help <command> for detailed info',
          '    - Commands are phase-sensitive for maximum effect'
        ];
      } else if (cmd.startsWith('help ')) {
        const helpCmd = cmd.split(' ')[1];
        if (commands[helpCmd]) {
          const info = commands[helpCmd] as CommandInfo;
          output = [
            `[*] Help for: ${helpCmd}`,
            `[*] Description: ${info.description}`,
            `[*] Phase: ${info.phase}`,
            `[*] Impact: ${info.impact}`,
            '[*] Examples:',
            ...info.examples.map(ex => `    ${ex}`),
            '',
            `[*] Hint: ${info.hint}`
          ];
        } else {
          output = [`[!] Unknown command: ${helpCmd}. Type 'help' for available commands.`];
        }
      } else if (cmdInfo) {
        // Phase-appropriate command execution
        const args = cmd.split(' ').slice(1);
        
        if (role === 'attacker') {
          switch (cmdBase) {
            case 'scan':
              const target = args[0] || '192.168.1.0/24';
              output = [
                `[*] Starting network scan on ${target}...`,
                '[+] Scan in progress:',
                '    → Checking for live hosts...',
                '    → Port scanning...',
                '    → Service detection...',
                '[+] Results:',
                '    192.168.1.1   (Gateway)',
                '    192.168.1.100 (Potential target, ports: 80,443,22)',
                '    192.168.1.101 (Potential target, ports: 80,8080)',
                '[*] Suggested next steps:',
                '    - Try: deploy for payload deployment',
                '    - Try: spoof to redirect traffic'
              ];
              break;
              
            case 'deploy':
              output = [
                '[*] Preparing payload deployment...',
                '[+] Checking target vulnerability...',
                '[+] Generating payload...',
                '[+] Deployment sequence:',
                '    → Stage 1: Initial access',
                '    → Stage 2: Persistence',
                '    → Stage 3: Privilege escalation',
                '[+] Deployment successful',
                '[*] Next recommended action:',
                '    - Try: inject to execute payload',
                '    - Try: intercept to capture data'
              ];
              break;
              
            default:
              output = [
                `[*] Executing ${cmdBase}...`,
                `[+] ${cmdInfo.description} in progress`,
                `[*] Phase impact: ${cmdInfo.impact}`,
                `[*] Hint: ${cmdInfo.hint}`
              ];
          }
        } else { // defender
          switch (cmdBase) {
            case 'monitor':
              output = [
                '[*] Initializing network monitoring...',
                '[+] System checks:',
                '    → IDS/IPS: Active',
                '    → Firewall: Enabled',
                '    → Logging: Verbose',
                '[+] Monitoring channels:',
                '    → Network traffic',
                '    → System logs',
                '    → Authentication attempts',
                '[*] Baseline established',
                '[*] Suggested actions:',
                '    - Use analyze to investigate suspicious activity',
                '    - Use scan to check for unauthorized devices'
              ];
              break;
              
            case 'analyze':
              const target = args[0] || 'all';
              output = [
                `[*] Analyzing ${target}...`,
                '[+] Analysis results:',
                '    → Unusual port activity detected',
                '    → Potential ARP poisoning attempt',
                '    → Suspicious outbound connections',
                '[!] High-priority findings:',
                '    - Unauthorized access attempts',
                '    - Possible data exfiltration',
                '[*] Recommended actions:',
                '    - Use block to prevent suspicious IPs',
                '    - Continue monitoring for changes'
              ];
              break;
              
            default:
              output = [
                `[*] Executing ${cmdBase}...`,
                `[+] ${cmdInfo.description} in progress`,
                `[*] Phase impact: ${cmdInfo.impact}`,
                `[*] Hint: ${cmdInfo.hint}`
              ];
          }
        }

      } else {
        output = [
          `[!] Unknown command: ${cmd}`,
          '[*] Type help for available commands'
        ];
      }

      newCommand.output = output;
      setHistory(prev => [...prev, newCommand]);

      // Send action to parent for processing
      try {
        const actionType = cmdBase;
        const cmdArgs = cmd.split(' ').slice(1);
        const actionData = { command: cmd, arguments: cmdArgs };
        await onAction(actionType, actionData);
        
        // Update score based on successful action
        if (cmdInfo) {
          const scoreImpact = cmdInfo.phase === 'response' ? 15 :
                            cmdInfo.phase === 'investigation' ? 10 : 5;
          await onScoreUpdate(scoreImpact);
        }
      } catch (error) {
        console.error('Failed to process command:', error);
        newCommand.output.push('[!] Error: Failed to process command');
        newCommand.type = 'error';
        setHistory(prev => [...prev.slice(0, -1), newCommand]);
      }

      setCommand('');
      setHistoryIndex(-1);
      setShowSuggestions(false);

      newCommand.output = output;
      setHistory(prev => [...prev, newCommand]);

      // Send action to parent for processing
      try {
        const actionType = cmd.split(' ')[0];
        await onAction(actionType, { command: cmd });
        
        // Update score based on action success
        if (role === 'defender' && (cmd.startsWith('block') || cmd.startsWith('analyze'))) {
          await onScoreUpdate(10); // Reward successful defensive actions
        }
      } catch (error) {
        console.error('Failed to process command:', error);
        newCommand.output.push('[!] Error: Failed to process command');
        newCommand.type = 'error';
        setHistory(prev => [...prev.slice(0, -1), newCommand]);
      }

      setCommand('');
      setHistoryIndex(-1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (historyIndex < history.length - 1) {
        const newIndex = historyIndex + 1;
        setHistoryIndex(newIndex);
        setCommand(history[history.length - 1 - newIndex].command);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setCommand(history[history.length - 1 - newIndex].command);
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setCommand('');
      }
    }
  };

  return (
    <div className="bg-black rounded-lg p-4 font-mono text-sm h-full flex flex-col">
      <div className="flex justify-between items-center mb-2">
        <div className="text-gray-400">Terminal ({role})</div>
        <div className="flex space-x-2">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
        </div>
      </div>

      <div 
        ref={terminalRef}
        className="flex-1 overflow-y-auto mb-2 space-y-1"
        onClick={() => inputRef.current?.focus()}
      >
        <AnimatePresence>
          {history.map((entry, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div className="text-gray-400">
                {entry.timestamp.toLocaleTimeString()} ${' '}
                <span className="text-cyan-400">{entry.command}</span>
              </div>
              {entry.output.map((line, j) => (
                <div
                  key={j}
                  className={`ml-4 ${
                    line.startsWith('[+]')
                      ? 'text-green-400'
                      : line.startsWith('[!]')
                      ? 'text-red-400'
                      : line.startsWith('[*]')
                      ? 'text-blue-400'
                      : 'text-gray-300'
                  }`}
                >
                  {line}
                </div>
              ))}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="relative">
        <div className="flex items-center text-gray-300">
          <span className="mr-2">$</span>
          <input
            ref={inputRef}
            type="text"
            value={command}
            onChange={handleInputChange}
            onKeyDown={handleCommand}
            onFocus={() => setShowSuggestions(command.length > 0)}
            className="flex-1 bg-transparent outline-none"
            disabled={disabled}
            autoFocus
          />
        </div>
        
        {/* Command suggestions and help */}
  {(showSuggestions && suggestions.length > 0) && (
          <div className="absolute bottom-full left-0 w-full bg-gray-900 border border-gray-700 rounded-t-lg overflow-hidden mb-1 max-h-[300px] overflow-y-auto">
            {suggestions.length > 0 ? (
              suggestions.map((suggestion, index) => (
                <div
                  key={suggestion.command}
                  className={`px-3 py-2 hover:bg-gray-800 cursor-pointer border-b border-gray-800 ${
                    index === suggestionIndex ? 'bg-gray-800' : ''
                  }`}
                  onClick={() => {
                    setCommand(suggestion.command);
                    setShowSuggestions(false);
                    inputRef.current?.focus();
                  }}
                >
                  <div className="flex justify-between items-center">
                    <span className="text-cyan-400">{suggestion.command}</span>
                    <span className="text-xs text-gray-500">Phase: {suggestion.info.phase}</span>
                  </div>
                  <div className="text-sm text-gray-400 mt-1">{suggestion.info.description}</div>
                  <div className="text-xs text-gray-500 mt-1">
                    <span className="text-yellow-500">Hint:</span> {suggestion.info.hint}
                  </div>
                  {suggestion.info.examples.length > 0 && (
                    <div className="text-xs text-gray-600 mt-1">
                      Example: {suggestion.info.examples[0]}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="px-3 py-2 border-b border-gray-800">
                <div className="text-sm text-gray-400">Available Commands:</div>
                {phaseSuggestions.map((suggestion) => (
                  <div
                    key={suggestion.command}
                    className="mt-2 hover:bg-gray-800 cursor-pointer p-2 rounded"
                    onClick={() => {
                      setCommand(suggestion.command);
                      setShowSuggestions(false);
                      inputRef.current?.focus();
                    }}
                  >
                    <span className="text-cyan-400">{suggestion.command}</span>
                    <div className="text-xs text-gray-500 mt-1">{suggestion.info.description}</div>
                  </div>
                ))}
              </div>
            )}
            <div className="px-3 py-2 text-xs text-gray-500 bg-gray-900 border-t border-gray-800">
              Press Tab to cycle through suggestions • Enter to execute • ↑↓ for history
            </div>
          </div>
        )}
      </div>
      {/* Command impact indicator */}
      {command && commands[command.split(' ')[0]] && (
        <div className="text-xs text-gray-500 mt-2 flex items-center">
          <span className="mr-2">Impact:</span>
          <span className={`px-2 py-1 rounded ${
            commands[command.split(' ')[0]].phase === 'response' ? 'bg-red-900 text-red-300' :
            commands[command.split(' ')[0]].phase === 'investigation' ? 'bg-yellow-900 text-yellow-300' :
            'bg-blue-900 text-blue-300'
          }`}>
            {commands[command.split(' ')[0]].impact}
          </span>
        </div>
      )}
      {/* Disabled overlay */}
      {disabled && (
        <div className="absolute inset-0 bg-black/60 rounded-lg flex items-center justify-center pointer-events-none">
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
            }}>{roomCode || '—'}</div>
            <div style={{fontSize: '0.95rem', color: '#ffe066', marginTop: '8px'}}>Session will start automatically when both roles are present.</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EvidenceTerminal;
