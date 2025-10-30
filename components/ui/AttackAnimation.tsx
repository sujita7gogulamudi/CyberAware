import React from 'react';

type AttackType = 'PHISHING' | 'MITM' | 'BITB' | 'RANSOMWARE' | 'SQL_INJECTION' | 'XSS' | 'DDoS' | 'ZERO_DAY';

interface AttackAnimationProps {
    attackType: AttackType;
}

const AttackAnimation: React.FC<AttackAnimationProps> = ({ attackType }) => {
    const renderAnimation = () => {
        switch (attackType) {
            case 'PHISHING':
                return (
                    <svg viewBox="0 0 400 240" className="w-full h-full">
                        <style>{`
                            .phishing-path {
                                stroke-dasharray: 4;
                                animation: phishing-flow 2s linear infinite;
                            }
                            @keyframes phishing-flow {
                                from { stroke-dashoffset: 20; }
                                to { stroke-dashoffset: 0; }
                            }
                        `}</style>
                        <defs>
                            <path id="phishing-path-to-user" d="M 100,120 C 150,70 250,70 300,120" fill="none" />
                            <path id="phishing-path-to-attacker" d="M 275,130 C 225,190 150,190 100,120" fill="none" />
                            <g id="stolen-key-icon">
                                <path d="M-2 -1 L-2 -3 L0 -3 L0 -1 Z M2 -1 L2 -3 L4 -3 L4 -1 Z M-1 0 L5 0 L5 2 L6 2 L6 3 L5 3 L5 4 L-1 4 Z M-2 1.5 a 1.5 1.5 0 1 0 0 3 a 1.5 1.5 0 1 0 0-3" />
                            </g>
                        </defs>

                        <g transform="translate(75 120)" style={{ color: '#ef4444' }}>
                            <circle cx="0" cy="0" r="30" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="2"/>
                            <text x="0" y="5" fill="white" textAnchor="middle" fontSize="14" className="font-mono">&gt;_</text>
                            <text x="0" y="45" fill="currentColor" textAnchor="middle" fontSize="12">Attacker</text>
                        </g>
                        <g transform="translate(325 120)" style={{ color: '#4ade80' }}>
                            <circle cx="0" cy="0" r="30" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="2"/>
                            <text x="0" y="8" fill="white" textAnchor="middle" fontSize="24">👤</text>
                            <text x="0" y="45" fill="currentColor" textAnchor="middle" fontSize="12">User</text>
                        </g>

                        <path d="M 100,120 C 150,70 250,70 300,120" stroke="#ef4444" strokeWidth="1.5" fill="none" className="phishing-path" />
                        <path d="M 275,130 C 225,190 150,190 100,120" stroke="#facc15" strokeWidth="1.5" fill="none" className="phishing-path" style={{ animationDirection: 'reverse' }}>
                            <animate attributeName="opacity" values="0;0;0;1;1;1;1;0" dur="8s" repeatCount="indefinite" />
                        </path>

                        <g fill="#ef4444">
                            <rect x="-5" y="-5" width="10" height="10" rx="2">
                                <animateMotion dur="2s" begin="0s" fill="freeze" repeatCount="indefinite">
                                    <mpath href="#phishing-path-to-user" />
                                </animateMotion>
                                <animate attributeName="opacity" values="0;1;1;0;0;0;0;0" dur="8s" repeatCount="indefinite" />
                            </rect>
                        </g>

                        <g fill="#facc15">
                            <use href="#stolen-key-icon" transform="scale(1.5)">
                                <animateMotion dur="2s" begin="4s" fill="freeze" repeatCount="indefinite">
                                    <mpath href="#phishing-path-to-attacker" />
                                </animateMotion>
                                <animate attributeName="opacity" values="0;0;0;0;0;1;1;0" dur="8s" repeatCount="indefinite" />
                            </use>
                        </g>
                    </svg>
                );

            case 'MITM':
                return (
                    <svg viewBox="0 0 400 240" className="w-full h-full">
                        <defs>
                            <g id="user-icon-mitm">
                                <rect x="-12" y="-10" width="24" height="18" rx="2" strokeWidth="1.5" />
                                <line x1="-14" y1="12" x2="14" y2="12" strokeWidth="2" />
                            </g>
                            <g id="server-icon-mitm">
                                <rect x="-12" y="-15" width="24" height="30" rx="2" strokeWidth="1.5" />
                                <line x1="-8" y1="-5" x2="8" y2="-5" strokeWidth="1.5" />
                                <line x1="-8" y1="0" x2="8" y2="0" strokeWidth="1.5" />
                                <line x1="-8" y1="5" x2="8" y2="5" strokeWidth="1.5" />
                            </g>
                        </defs>

                        <g transform="translate(50 85)" style={{ color: '#4ade80' }}>
                            <circle cx="0" cy="0" r="25" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="2"/>
                            <use href="#user-icon-mitm" stroke="currentColor" fill="none" />
                            <text x="0" y="45" fill="currentColor" textAnchor="middle" fontSize="12">User</text>
                        </g>
                        <g transform="translate(350 85)" style={{ color: '#60a5fa' }}>
                            <circle cx="0" cy="0" r="25" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="2"/>
                            <use href="#server-icon-mitm" stroke="currentColor" fill="none" />
                            <text x="0" y="45" fill="currentColor" textAnchor="middle" fontSize="12">Server</text>
                        </g>
                        <g transform="translate(200 180)" style={{ color: '#ef4444' }}>
                            <circle cx="0" cy="0" r="25" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="2">
                                <animate attributeName="opacity" values="0;1;1;1;1;1;1;1;0" dur="9s" repeatCount="indefinite" />
                            </circle>
                            <text x="0" y="8" fill="white" textAnchor="middle" fontSize="20" opacity="0">
                                <animate attributeName="opacity" values="0;1;1;1;1;1;1;1;0" dur="9s" repeatCount="indefinite" />
                                🕵️
                            </text>
                        </g>

                        <path d="M 75,85 L 325,85" stroke="#4ade80" strokeWidth="2.5" strokeLinecap="round">
                            <animate attributeName="opacity" values="1;0;0;0;0;0;0;0;1" dur="9s" repeatCount="indefinite" />
                        </path>

                        <path d="M 75,85 C 100,180 150,180 200,180" stroke="#ef4444" strokeWidth="2.5" fill="none" strokeLinecap="round">
                            <animate attributeName="opacity" values="0;0;1;1;1;1;1;1;0" dur="9s" repeatCount="indefinite" />
                        </path>
                        <path d="M 200,180 C 250,180 300,180 325,85" stroke="#ef4444" strokeWidth="2.5" fill="none" strokeLinecap="round">
                            <animate attributeName="opacity" values="0;0;1;1;1;1;1;1;0" dur="9s" repeatCount="indefinite" />
                        </path>

                        <rect x="-5" y="-5" width="10" height="10" rx="2" fill="#facc15">
                            <animateMotion dur="2s" begin="4s" repeatCount="indefinite" fill="freeze" path="M 75,85 C 100,180 150,180 200,180" />
                            <animate attributeName="opacity" values="0;0;0;0;1;1;0;0;0" dur="9s" repeatCount="indefinite"/>
                        </rect>
                    </svg>
                );

            case 'BITB':
                return (
                    <svg viewBox="0 0 400 220" className="w-full h-full">
                        <rect x="10" y="10" width="380" height="200" rx="8" fill="#1a1a2e" stroke="#374151" strokeWidth="1" />
                        <rect x="10" y="10" width="380" height="30" fill="#1f2937" rx="8" />
                        <circle cx="25" cy="25" r="5" fill="#ef4444" />
                        <circle cx="45" cy="25" r="5" fill="#facc15" />
                        <circle cx="65" cy="25" r="5" fill="#4ade80" />
                        <text x="90" y="28" fill="#9ca3af" fontSize="8">https://secure-login.com</text>

                        <g opacity="0">
                            <animate attributeName="opacity" values="0;0;1;1;0" dur="6s" repeatCount="indefinite" />
                            <rect x="100" y="50" width="200" height="120" rx="5" fill="#1a1a2e" stroke="#8b5cf6" strokeWidth="2"/>
                            <rect x="100" y="50" width="200" height="20" fill="#8b5cf6" />
                            <text x="200" y="64" fill="white" textAnchor="middle" fontSize="10" fontWeight="bold">Sign in with Google</text>
                            <rect x="130" y="90" width="140" height="20" rx="3" fill="#8b5cf6" />
                            <text x="200" y="103" fill="white" textAnchor="middle" fontSize="9">Sign in</text>
                        </g>
                    </svg>
                );

            case 'RANSOMWARE':
                return (
                     <svg viewBox="0 0 400 210" className="w-full h-full">
                         <defs>
                            <path id="file-icon-path" d="M0 0 H30 L40 10 V50 H0 Z" />
                            <path id="file-icon-fold" d="M30 0 V10 H40" fill="none" stroke="rgb(var(--color-primary))" strokeWidth="1.5" />
                        </defs>
                        {/* File icons that flash and stay red */}
                        {[...Array(5)].map((_, i) => (
                             <g key={`file-${i}`} transform={`translate(${50 + i * 70}, 80)`}>
                                <use href="#file-icon-path" style={{
                                    animation: 'file-flash-red 0.4s ease-in-out forwards',
                                    animationDelay: `${0.8 + i * 0.2}s`
                                }} />
                                <use href="#file-icon-fold" />
                            </g>
                        ))}
                        {/* Lock icons appearing on files */}
                        {[...Array(5)].map((_, i) => (
                            <g key={`lock-${i}`} className="anim-ransom-lock svg-glow" style={{ opacity: 0, animationDelay: `${1.2 + i * 0.2}s`, color: '#facc15' }}>
                                <rect x={50 + i * 70 + 10} y="70" width="20" height="15" rx="3" fill="transparent" stroke="currentColor" strokeWidth="3" />
                                <rect x={50 + i * 70 + 5} y="80" width="30" height="20" rx="3" fill="currentColor" />
                            </g>
                        ))}
                         {/* "LOCKED" text appearing under files */}
                         {[...Array(5)].map((_, i) => (
                             <text
                                 key={`text-${i}`}
                                 x={50 + i * 70 + 20}
                                 y="145"
                                 fill="#ef4444"
                                 fontSize="10"
                                 fontWeight="bold"
                                 textAnchor="middle"
                                 className="anim-encrypted-text font-mono svg-glow"
                                 style={{ opacity: 0, animationDelay: `${1.8 + i * 0.2}s`, color: '#ef4444' }}
                             >
                                 LOCKED
                             </text>
                         ))}
                        {/* Skull icon */}
                        <g className="anim-attacker-node anim-node svg-glow" style={{ animationDelay: '0.2s', color: '#ef4444' }}>
                            <text x="200" y="40" fontSize="30" textAnchor="middle">💀</text>
                        </g>
                    </svg>
                );

            case 'SQL_INJECTION':
                return (
                    <svg viewBox="0 0 400 240" className="w-full h-full">
                        <g transform="translate(80, 120)">
                            <circle r="30" fill="#3b82f6" fillOpacity="0.2" stroke="#3b82f6" strokeWidth="2"/>
                            <text y="8" textAnchor="middle" fontSize="24" fill="white">👤</text>
                            <text y="50" textAnchor="middle" fontSize="12" fill="#3b82f6">User</text>
                        </g>
                        <g transform="translate(320, 120)">
                            <rect x="-30" y="-30" width="60" height="60" rx="6" fill="#1e40af" fillOpacity="0.3" stroke="#3b82f6" strokeWidth="2"/>
                            <text y="8" textAnchor="middle" fontSize="20">🗄️</text>
                            <text y="50" textAnchor="middle" fontSize="12" fill="#3b82f6">DB</text>
                        </g>

                        <path d="M 110,120 L 290,120" stroke="#3b82f6" strokeWidth="2" fill="none" strokeDasharray="6,4">
                            <animate attributeName="stroke-dashoffset" from="10" to="0" dur="1s" repeatCount="indefinite"/>
                        </path>

                        <g fill="#facc15">
                            <rect x="-40" y="-20" width="80" height="40" rx="4">
                                <animateMotion dur="2s" repeatCount="indefinite" path="M 110,120 L 290,120" />
                            </rect>
                            <text x="0" y="0" textAnchor="middle" fontSize="8" fill="#000" fontWeight="bold">
                                <animateMotion dur="2s" repeatCount="indefinite" path="M 110,120 L 290,120" />
                                ' OR 1=1 --
                            </text>
                        </g>
                    </svg>
                );

            case 'XSS':
                return (
                    <svg viewBox="0 0 400 240" className="w-full h-full">
                        <rect x="40" y="40" width="320" height="160" rx="8" fill="#0f1419" stroke="#374151" strokeWidth="2"/>
                        <rect x="40" y="40" width="320" height="30" fill="#1f2937" rx="8"/>
                        <text x="200" y="62" textAnchor="middle" fontSize="12" fill="#9ca3af">Comment Section</text>

                        <text x="200" y="120" textAnchor="middle" fontSize="10" fill="#4ade80" fontFamily="monospace">
                            Nice post!
                        </text>

                        <text x="200" y="150" textAnchor="middle" fontSize="9" fill="#ef4444" fontFamily="monospace" opacity="0">
                            <animate attributeName="opacity" values="0;0;1;1" keyTimes="0;0.5;0.6;1" dur="5s" repeatCount="indefinite"/>
                            &lt;script&gt;alert('XSS')&lt;/script&gt;
                        </text>

                        <circle cx="360" cy="50" r="20" fill="#ef4444" fillOpacity="0.3" opacity="0">
                            <animate attributeName="opacity" values="0;0;0;1" keyTimes="0;0.6;0.7;1" dur="5s" repeatCount="indefinite"/>
                            <animate attributeName="r" values="20;25;20" dur="1s" begin="3.5s" repeatCount="indefinite"/>
                        </circle>
                    </svg>
                );

            case 'DDoS':
                return (
                    <svg viewBox="0 0 400 240" className="w-full h-full">
                        <g transform="translate(320, 120)">
                            <circle r="40" fill="#60a5fa" fillOpacity="0.2" stroke="#60a5fa" strokeWidth="3"/>
                            <text y="10" textAnchor="middle" fontSize="30">🏢</text>
                            <text y="60" textAnchor="middle" fontSize="12" fill="#60a5fa">Server</text>
                        </g>

                        {[...Array(6)].map((_, i) => {
                            const angle = (i * 60) - 90;
                            const x = 200 + Math.cos(angle * Math.PI / 180) * 100;
                            const y = 120 + Math.sin(angle * Math.PI / 180) * 80;
                            return (
                                <g key={i} opacity="0">
                                    <animate attributeName="opacity" values="0;1;1;1" keyTimes="0;0.1;0.3;1" dur="6s" begin={`${i * 0.4}s`} repeatCount="indefinite"/>
                                    <circle cx={x} cy={y} r="15" fill="#ef4444" fillOpacity="0.3" stroke="#ef4444" strokeWidth="1.5"/>
                                    <text x={x} y={y + 5} textAnchor="middle" fontSize="14">🤖</text>
                                    <path d={`M ${x},${y} L 320,120`} stroke="#ef4444" strokeWidth="1.5" strokeDasharray="4,3" opacity="0.7">
                                        <animate attributeName="stroke-dashoffset" from="0" to="-7" dur="0.8s" repeatCount="indefinite"/>
                                    </path>
                                </g>
                            );
                        })}
                    </svg>
                );

            case 'ZERO_DAY':
                return (
                    <svg viewBox="0 0 400 240" className="w-full h-full">
                        <g transform="translate(200, 120)">
                            <rect x="-70" y="-80" width="140" height="160" rx="8" fill="#1a1a2e" stroke="#4b5563" strokeWidth="2"/>
                            <rect x="-70" y="-80" width="140" height="25" fill="#1f2937"/>
                            <text y="-60" textAnchor="middle" fontSize="11" fill="#9ca3af">App v1.0</text>
                            <rect x="-50" y="-40" width="100" height="8" rx="4" fill="#4ade80"/>
                            <rect x="-50" y="-25" width="100" height="8" rx="4" fill="#4ade80"/>
                            <rect x="-50" y="-10" width="100" height="8" rx="4" fill="#4ade80"/>
                            <circle cx="0" cy="30" r="20" fill="#ef4444" fillOpacity="0.3" opacity="0">
                                <animate attributeName="opacity" values="0;0;1;1" keyTimes="0;0.4;0.5;1" dur="5s" repeatCount="indefinite"/>
                            </circle>
                            <text y="35" textAnchor="middle" fontSize="14" fill="#ef4444" opacity="0">
                                <animate attributeName="opacity" values="0;0;1;1" keyTimes="0;0.4;0.5;1" dur="5s" repeatCount="indefinite"/>
                                🕳️
                            </text>
                        </g>
                        <g transform="translate(80, 80)" opacity="0">
                            <animate attributeName="opacity" values="0;0;1;1" keyTimes="0;0.3;0.4;1" dur="5s" repeatCount="indefinite"/>
                            <circle r="25" fill="#ef4444" fillOpacity="0.3" stroke="#ef4444" strokeWidth="2"/>
                            <text y="8" textAnchor="middle" fontSize="20">🦹</text>
                        </g>
                    </svg>
                );

            default:
                return null;
        }
    };

    return (
        <div className="w-full h-full">
            {renderAnimation()}
        </div>
    );
};

export default AttackAnimation;