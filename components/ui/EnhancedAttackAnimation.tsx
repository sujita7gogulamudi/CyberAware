import React from 'react';

type AttackType = 'PHISHING' | 'MITM' | 'BITB' | 'RANSOMWARE' | 'SQL_INJECTION' | 'XSS' | 'DDoS' | 'ZERO_DAY';

interface EnhancedAttackAnimationProps {
    attackType: AttackType;
    isDetailed?: boolean;
    // Optional size hint for different contexts. small = compact overview, medium = card, large = fullscreen/detail
    size?: 'small' | 'medium' | 'large';
}

const EnhancedAttackAnimation: React.FC<EnhancedAttackAnimationProps> = ({ attackType, isDetailed = false, size = 'large' }) => {
    // Map size hint to sensible Tailwind classes. Keep responsive defaults.
    const sizeClass = size === 'small' ? 'w-full h-[160px] md:h-[200px]' : size === 'medium' ? 'w-full h-[260px]' : (isDetailed ? 'w-full h-[480px]' : 'w-full h-full');

    const renderAnimation = () => {
        switch (attackType) {
            case 'PHISHING':
                return (
                    <svg viewBox="0 0 500 300" className={size}>
                        <defs>
                            <linearGradient id="phish-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#ef4444" stopOpacity="0.8"/>
                                <stop offset="100%" stopColor="#dc2626" stopOpacity="0.4"/>
                            </linearGradient>
                            <filter id="glow">
                                <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                                <feMerge>
                                    <feMergeNode in="coloredBlur"/>
                                    <feMergeNode in="SourceGraphic"/>
                                </feMerge>
                            </filter>
                            <filter id="strong-glow">
                                <feGaussianBlur stdDeviation="5" result="coloredBlur"/>
                                <feMerge>
                                    <feMergeNode in="coloredBlur"/>
                                    <feMergeNode in="SourceGraphic"/>
                                </feMerge>
                            </filter>
                        </defs>

                        <g transform="translate(100, 150)">
                            <circle r="40" fill="url(#phish-gradient)" filter="url(#strong-glow)">
                                <animate attributeName="r" values="40;45;40" dur="2s" repeatCount="indefinite"/>
                            </circle>
                            <text y="8" textAnchor="middle" fontSize="24" fill="#fff">🎣</text>
                            <text y="65" textAnchor="middle" fontSize="14" fill="#ef4444" fontWeight="bold">Attacker</text>
                            <circle r="40" fill="none" stroke="#ef4444" strokeWidth="2" opacity="0.3">
                                <animate attributeName="r" values="40;60;80" dur="2s" repeatCount="indefinite"/>
                                <animate attributeName="opacity" values="0.3;0.1;0" dur="2s" repeatCount="indefinite"/>
                            </circle>
                        </g>

                        <g transform="translate(400, 150)">
                            <circle r="40" fill="#4ade80" fillOpacity="0.2" stroke="#4ade80" strokeWidth="3" filter="url(#glow)"/>
                            <text y="8" textAnchor="middle" fontSize="24">👤</text>
                            <text y="65" textAnchor="middle" fontSize="14" fill="#4ade80" fontWeight="bold">Victim</text>
                            <circle r="40" fill="none" stroke="#facc15" strokeWidth="3" opacity="0">
                                <animate attributeName="opacity" values="0;0;0;0;0.8;0.8;0" keyTimes="0;0.3;0.4;0.6;0.7;0.9;1" dur="8s" repeatCount="indefinite"/>
                                <animate attributeName="r" values="40;50;60" dur="1s" begin="4s" repeatCount="indefinite"/>
                            </circle>
                        </g>

                        <path d="M 140,150 Q 250,50 360,150" stroke="#ef4444" strokeWidth="3" fill="none" strokeDasharray="8,4" filter="url(#glow)">
                            <animate attributeName="stroke-dashoffset" from="0" to="12" dur="0.5s" repeatCount="indefinite"/>
                        </path>

                        <g filter="url(#strong-glow)">
                            <rect x="-15" y="-12" width="30" height="24" rx="4" fill="#ef4444">
                                <animateMotion dur="2s" repeatCount="indefinite" path="M 140,150 Q 250,50 360,150">
                                    <animate attributeName="opacity" values="1;1;1;0;0;0;0;0" dur="8s" repeatCount="indefinite"/>
                                </animateMotion>
                            </rect>
                            <text x="0" y="4" textAnchor="middle" fontSize="16" fill="#fff">
                                <animateMotion dur="2s" repeatCount="indefinite" path="M 140,150 Q 250,50 360,150">
                                    <animate attributeName="opacity" values="1;1;1;0;0;0;0;0" dur="8s" repeatCount="indefinite"/>
                                </animateMotion>
                                📧
                            </text>
                        </g>

                        <g transform="translate(250, 100)" opacity="0">
                            <animate attributeName="opacity" values="0;0;0;1;1;0;0;0" keyTimes="0;0.25;0.3;0.4;0.6;0.7;0.9;1" dur="8s" repeatCount="indefinite"/>
                            <rect x="-60" y="-40" width="120" height="80" rx="6" fill="#1a1a2e" stroke="#ef4444" strokeWidth="2" filter="url(#strong-glow)"/>
                            <rect x="-60" y="-40" width="120" height="20" fill="#ef4444"/>
                            <text y="-25" textAnchor="middle" fontSize="11" fill="#fff" fontWeight="bold">⚠️ Urgent Action Required</text>
                            <text y="0" textAnchor="middle" fontSize="10" fill="#ccc">Click to verify account</text>
                            <rect x="-35" y="10" width="70" height="18" rx="4" fill="#ef4444">
                                <animate attributeName="fill" values="#ef4444;#ff6b6b;#ef4444" dur="1s" repeatCount="indefinite"/>
                            </rect>
                            <text y="23" textAnchor="middle" fontSize="10" fill="#fff" fontWeight="bold">Login Now</text>
                        </g>

                        <g filter="url(#strong-glow)">
                            <path d="M-10,-8 L-8,-10 L8,-10 L10,-8 L10,8 L-10,8 Z" fill="#facc15">
                                <animateMotion dur="2.5s" begin="4s" repeatCount="indefinite" path="M 360,150 Q 250,220 140,150">
                                    <animate attributeName="opacity" values="0;0;0;0;0;1;1;0" dur="8s" repeatCount="indefinite"/>
                                </animateMotion>
                            </path>
                            <text x="0" y="2" textAnchor="middle" fontSize="12" fill="#000" fontWeight="bold">
                                <animateMotion dur="2.5s" begin="4s" repeatCount="indefinite" path="M 360,150 Q 250,220 140,150">
                                    <animate attributeName="opacity" values="0;0;0;0;0;1;1;0" dur="8s" repeatCount="indefinite"/>
                                </animateMotion>
                                🔑
                            </text>
                        </g>

                        <path d="M 360,150 Q 250,220 140,150" stroke="#facc15" strokeWidth="3" fill="none" strokeDasharray="8,4" filter="url(#glow)">
                            <animate attributeName="opacity" values="0;0;0;0;0;1;1;0" dur="8s" repeatCount="indefinite"/>
                            <animate attributeName="stroke-dashoffset" from="12" to="0" dur="0.5s" repeatCount="indefinite"/>
                        </path>
                    </svg>
                );

            case 'MITM':
                return (
                    <svg viewBox="0 0 500 300" className={size}>
                        <defs>
                            <linearGradient id="mitm-evil" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#ef4444"/>
                                <stop offset="100%" stopColor="#7c2d12"/>
                            </linearGradient>
                            <linearGradient id="mitm-safe" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#4ade80"/>
                                <stop offset="100%" stopColor="#059669"/>
                            </linearGradient>
                        </defs>

                        <g transform="translate(80, 100)">
                            <circle r="35" fill="url(#mitm-safe)" filter="url(#glow)" opacity="0.3"/>
                            <circle r="35" fill="none" stroke="#4ade80" strokeWidth="2"/>
                            <text y="8" textAnchor="middle" fontSize="28">💻</text>
                            <text y="60" textAnchor="middle" fontSize="12" fill="#4ade80" fontWeight="bold">User</text>
                        </g>

                        <g transform="translate(420, 100)">
                            <circle r="35" fill="#60a5fa" fillOpacity="0.2" filter="url(#glow)"/>
                            <circle r="35" fill="none" stroke="#60a5fa" strokeWidth="2"/>
                            <text y="8" textAnchor="middle" fontSize="28">🏢</text>
                            <text y="60" textAnchor="middle" fontSize="12" fill="#60a5fa" fontWeight="bold">Server</text>
                        </g>

                        <g transform="translate(250, 220)">
                            <circle r="45" fill="url(#mitm-evil)" filter="url(#strong-glow)" opacity="0">
                                <animate attributeName="opacity" values="0;1;1;1;1" keyTimes="0;0.2;0.4;0.8;1" dur="8s" repeatCount="indefinite"/>
                            </circle>
                            <circle r="45" fill="none" stroke="#ef4444" strokeWidth="3" opacity="0">
                                <animate attributeName="opacity" values="0;1;1;1;1" keyTimes="0;0.2;0.4;0.8;1" dur="8s" repeatCount="indefinite"/>
                            </circle>
                            <text y="10" textAnchor="middle" fontSize="32" opacity="0">
                                <animate attributeName="opacity" values="0;1;1;1;1" keyTimes="0;0.2;0.4;0.8;1" dur="8s" repeatCount="indefinite"/>
                                🕵️
                            </text>
                            <text y="70" textAnchor="middle" fontSize="12" fill="#ef4444" fontWeight="bold" opacity="0">
                                <animate attributeName="opacity" values="0;1;1;1;1" keyTimes="0;0.2;0.4;0.8;1" dur="8s" repeatCount="indefinite"/>
                                Attacker (MitM)
                            </text>

                            <g opacity="0">
                                <animate attributeName="opacity" values="0;0;0;0.8;0.8;0.8;0.8" keyTimes="0;0.3;0.4;0.5;0.7;0.9;1" dur="8s" repeatCount="indefinite"/>
                                <path d="M-20,-50 L20,-50 L25,-45 L25,-35 L-25,-35 L-25,-45 Z" fill="#1a1a2e" stroke="#facc15" strokeWidth="2"/>
                                <text y="-40" textAnchor="middle" fontSize="8" fill="#facc15">READING DATA</text>
                                <circle cx="0" cy="-42" r="1" fill="#facc15">
                                    <animate attributeName="opacity" values="1;0;1" dur="0.8s" repeatCount="indefinite"/>
                                </circle>
                            </g>
                        </g>

                        <path d="M 115,100 L 385,100" stroke="#4ade80" strokeWidth="4" strokeDasharray="300" strokeDashoffset="300" opacity="1">
                            <animate attributeName="stroke-dashoffset" values="300;0" dur="1s" fill="freeze"/>
                            <animate attributeName="opacity" values="1;0;0;0;0" keyTimes="0;0.2;0.4;0.8;1" dur="8s" repeatCount="indefinite"/>
                        </path>

                        <path d="M 115,100 Q 150,180 250,220" stroke="#ef4444" strokeWidth="4" fill="none" strokeDasharray="8,4" opacity="0">
                            <animate attributeName="opacity" values="0;0;1;1;1;1" keyTimes="0;0.2;0.3;0.5;0.8;1" dur="8s" repeatCount="indefinite"/>
                            <animate attributeName="stroke-dashoffset" from="0" to="-12" dur="0.4s" repeatCount="indefinite"/>
                        </path>
                        <path d="M 250,220 Q 350,180 385,100" stroke="#ef4444" strokeWidth="4" fill="none" strokeDasharray="8,4" opacity="0">
                            <animate attributeName="opacity" values="0;0;1;1;1;1" keyTimes="0;0.2;0.3;0.5;0.8;1" dur="8s" repeatCount="indefinite"/>
                            <animate attributeName="stroke-dashoffset" from="0" to="-12" dur="0.4s" repeatCount="indefinite"/>
                        </path>

                        <g filter="url(#strong-glow)">
                            <circle r="8" fill="#facc15">
                                <animateMotion dur="1.5s" begin="2.5s" repeatCount="indefinite" path="M 115,100 Q 150,180 250,220"/>
                                <animate attributeName="opacity" values="0;0;0;1;1;0;0" keyTimes="0;0.25;0.3;0.35;0.55;0.6;1" dur="8s" repeatCount="indefinite"/>
                            </circle>
                        </g>
                        <g filter="url(#strong-glow)">
                            <circle r="8" fill="#facc15">
                                <animateMotion dur="1.5s" begin="4.2s" repeatCount="indefinite" path="M 250,220 Q 350,180 385,100"/>
                                <animate attributeName="opacity" values="0;0;0;0;0;1;1;0" keyTimes="0;0.25;0.3;0.45;0.5;0.55;0.75;1" dur="8s" repeatCount="indefinite"/>
                            </circle>
                        </g>
                    </svg>
                );

            case 'BITB':
                return (
                    <svg viewBox="0 0 500 320" className={size}>
                        <defs>
                            <filter id="window-shadow">
                                <feDropShadow dx="0" dy="4" stdDeviation="8" floodColor="#000" floodOpacity="0.5"/>
                            </filter>
                        </defs>

                        <rect x="20" y="20" width="460" height="280" rx="12" fill="#0f1419" stroke="#374151" strokeWidth="2"/>
                        <rect x="20" y="20" width="460" height="35" rx="12" fill="#1f2937"/>
                        <circle cx="40" cy="37" r="6" fill="#ef4444"/>
                        <circle cx="60" cy="37" r="6" fill="#facc15"/>
                        <circle cx="80" cy="37" r="6" fill="#4ade80"/>
                        <rect x="100" y="30" width="280" height="14" rx="7" fill="#374151"/>
                        <text x="110" y="41" fontSize="10" fill="#9ca3af">https://secure-bank-login.com</text>

                        <rect x="40" y="80" width="420" height="200" rx="8" fill="#1a1a2e" stroke="#4b5563" strokeWidth="1"/>
                        <text x="250" y="120" textAnchor="middle" fontSize="16" fill="#9ca3af">Your trusted banking website</text>
                        <rect x="180" y="140" width="140" height="30" rx="6" fill="#3b82f6"/>
                        <text x="250" y="162" textAnchor="middle" fontSize="14" fill="#fff" fontWeight="bold">Login to Account</text>

                        <g className="animate-pulse-slow">
                            <rect x="120" y="100" width="260" height="160" rx="8" fill="#111827" stroke="#ef4444" strokeWidth="3" filter="url(#window-shadow)" opacity="0">
                                <animate attributeName="opacity" values="0;0;1;1;1;1" keyTimes="0;0.3;0.35;0.7;0.9;1" dur="6s" repeatCount="indefinite"/>
                                <animateTransform attributeName="transform" type="translate" values="0,10;0,10;0,0;0,0;0,0;0,0" keyTimes="0;0.3;0.35;0.7;0.9;1" dur="6s" repeatCount="indefinite"/>
                            </rect>
                            <rect x="120" y="100" width="260" height="28" rx="8" fill="#1f2937" opacity="0">
                                <animate attributeName="opacity" values="0;0;1;1;1;1" keyTimes="0;0.3;0.35;0.7;0.9;1" dur="6s" repeatCount="indefinite"/>
                                <animateTransform attributeName="transform" type="translate" values="0,10;0,10;0,0;0,0;0,0;0,0" keyTimes="0;0.3;0.35;0.7;0.9;1" dur="6s" repeatCount="indefinite"/>
                            </rect>
                            <text x="250" y="118" textAnchor="middle" fontSize="11" fill="#fff" fontWeight="bold" opacity="0">
                                <animate attributeName="opacity" values="0;0;1;1;1;1" keyTimes="0;0.3;0.35;0.7;0.9;1" dur="6s" repeatCount="indefinite"/>
                                <animateTransform attributeName="transform" type="translate" values="0,10;0,10;0,0;0,0;0,0;0,0" keyTimes="0;0.3;0.35;0.7;0.9;1" dur="6s" repeatCount="indefinite"/>
                                🔒 Secure Login - accounts.google.com
                            </text>

                            <g transform="translate(140, 145)" opacity="0">
                                <animate attributeName="opacity" values="0;0;1;1;1;1" keyTimes="0;0.3;0.35;0.7;0.9;1" dur="6s" repeatCount="indefinite"/>
                                <animateTransform attributeName="transform" type="translate" values="0,10;0,10;0,0;0,0;0,0;0,0" keyTimes="0;0.3;0.35;0.7;0.9;1" dur="6s" repeatCount="indefinite" additive="sum"/>
                                <rect x="0" y="0" width="10" height="10" fill="#F25022"/>
                                <rect x="12" y="0" width="10" height="10" fill="#7FBA00"/>
                                <rect x="0" y="12" width="10" height="10" fill="#00A4EF"/>
                                <rect x="12" y="12" width="10" height="10" fill="#FFB900"/>
                                <text x="28" y="16" fontSize="12" fill="#fff" fontWeight="bold">Microsoft</text>
                            </g>

                            <rect x="140" y="180" width="220" height="22" rx="4" fill="#374151" opacity="0">
                                <animate attributeName="opacity" values="0;0;1;1;1;1" keyTimes="0;0.3;0.35;0.7;0.9;1" dur="6s" repeatCount="indefinite"/>
                                <animateTransform attributeName="transform" type="translate" values="0,10;0,10;0,0;0,0;0,0;0,0" keyTimes="0;0.3;0.35;0.7;0.9;1" dur="6s" repeatCount="indefinite"/>
                            </rect>
                            <rect x="140" y="210" width="220" height="22" rx="4" fill="#374151" opacity="0">
                                <animate attributeName="opacity" values="0;0;1;1;1;1" keyTimes="0;0.3;0.35;0.7;0.9;1" dur="6s" repeatCount="indefinite"/>
                                <animateTransform attributeName="transform" type="translate" values="0,10;0,10;0,0;0,0;0,0;0,0" keyTimes="0;0.3;0.35;0.7;0.9;1" dur="6s" repeatCount="indefinite"/>
                            </rect>
                            <rect x="280" y="240" width="80" height="28" rx="6" fill="#ef4444" opacity="0">
                                <animate attributeName="opacity" values="0;0;1;1;1;1" keyTimes="0;0.3;0.35;0.7;0.9;1" dur="6s" repeatCount="indefinite"/>
                                <animateTransform attributeName="transform" type="translate" values="0,10;0,10;0,0;0,0;0,0;0,0" keyTimes="0;0.3;0.35;0.7;0.9;1" dur="6s" repeatCount="indefinite"/>
                                <animate attributeName="fill" values="#ef4444;#ff6b6b;#ef4444" dur="1s" repeatCount="indefinite"/>
                            </rect>
                            <text x="320" y="258" textAnchor="middle" fontSize="12" fill="#fff" fontWeight="bold" opacity="0">
                                <animate attributeName="opacity" values="0;0;1;1;1;1" keyTimes="0;0.3;0.35;0.7;0.9;1" dur="6s" repeatCount="indefinite"/>
                                <animateTransform attributeName="transform" type="translate" values="0,10;0,10;0,0;0,0;0,0;0,0" keyTimes="0;0.3;0.35;0.7;0.9;1" dur="6s" repeatCount="indefinite"/>
                                Sign In
                            </text>

                            <text x="400" y="80" fontSize="48" opacity="0">
                                <animate attributeName="opacity" values="0;0;0;0;1;1" keyTimes="0;0.5;0.6;0.65;0.7;1" dur="6s" repeatCount="indefinite"/>
                                ⚠️
                            </text>
                        </g>
                    </svg>
                );

            case 'RANSOMWARE':
                return (
                    <svg viewBox="0 0 500 300" className={size}>
                        <defs>
                            <linearGradient id="fire-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                                <stop offset="0%" stopColor="#ef4444"/>
                                <stop offset="100%" stopColor="#991b1b"/>
                            </linearGradient>
                        </defs>

                        <g transform="translate(250, 50)">
                            <circle r="35" fill="url(#fire-gradient)" filter="url(#strong-glow)" opacity="0">
                                <animate attributeName="opacity" values="0;1;1;1;1" keyTimes="0;0.15;0.3;0.7;1" dur="6s" repeatCount="indefinite"/>
                                <animate attributeName="r" values="35;40;35" dur="2s" repeatCount="indefinite"/>
                            </circle>
                            <text y="12" textAnchor="middle" fontSize="36" opacity="0">
                                <animate attributeName="opacity" values="0;1;1;1;1" keyTimes="0;0.15;0.3;0.7;1" dur="6s" repeatCount="indefinite"/>
                                💀
                            </text>
                            <text y="60" textAnchor="middle" fontSize="11" fill="#ef4444" fontWeight="bold" opacity="0">
                                <animate attributeName="opacity" values="0;1;1;1;1" keyTimes="0;0.15;0.3;0.7;1" dur="6s" repeatCount="indefinite"/>
                                RANSOMWARE
                            </text>
                        </g>

                        {[...Array(6)].map((_, i) => {
                            const x = 80 + (i % 3) * 140;
                            const y = 140 + Math.floor(i / 3) * 90;
                            const delay = i * 0.15;

                            return (
                                <g key={i} transform={`translate(${x}, ${y})`}>
                                    <path d="M-20,-30 L15,-30 L25,-20 L25,30 L-20,30 Z" fill="#4ade80" stroke="#059669" strokeWidth="2">
                                        <animate attributeName="fill" values="#4ade80;#4ade80;#ef4444;#ef4444" keyTimes="0;0.3;0.35;1" dur="6s" begin={`${delay}s`} repeatCount="indefinite"/>
                                    </path>
                                    <path d="M15,-30 L25,-20 L15,-20 Z" fill="#059669">
                                        <animate attributeName="fill" values="#059669;#059669;#991b1b;#991b1b" keyTimes="0;0.3;0.35;1" dur="6s" begin={`${delay}s`} repeatCount="indefinite"/>
                                    </path>
                                    <rect x="-10" y="-5" width="15" height="2" fill="#059669">
                                        <animate attributeName="fill" values="#059669;#059669;#7c2d12;#7c2d12" keyTimes="0;0.3;0.35;1" dur="6s" begin={`${delay}s`} repeatCount="indefinite"/>
                                    </rect>
                                    <rect x="-10" y="2" width="15" height="2" fill="#059669">
                                        <animate attributeName="fill" values="#059669;#059669;#7c2d12;#7c2d12" keyTimes="0;0.3;0.35;1" dur="6s" begin={`${delay}s`} repeatCount="indefinite"/>
                                    </rect>
                                    <rect x="-10" y="9" width="15" height="2" fill="#059669">
                                        <animate attributeName="fill" values="#059669;#059669;#7c2d12;#7c2d12" keyTimes="0;0.3;0.35;1" dur="6s" begin={`${delay}s`} repeatCount="indefinite"/>
                                    </rect>

                                    <g opacity="0">
                                        <animate attributeName="opacity" values="0;0;0;1;1" keyTimes="0;0.3;0.4;0.45;1" dur="6s" begin={`${delay}s`} repeatCount="indefinite"/>
                                        <rect x="-12" y="-18" width="14" height="16" rx="2" fill="none" stroke="#facc15" strokeWidth="2.5" filter="url(#strong-glow)"/>
                                        <rect x="-16" y="-8" width="22" height="16" rx="3" fill="#facc15" filter="url(#strong-glow)"/>
                                        <circle cx="-5" cy="0" r="2" fill="#1a1a2e"/>
                                    </g>

                                    <text y="50" textAnchor="middle" fontSize="9" fill="#ef4444" fontWeight="bold" className="font-mono" opacity="0">
                                        <animate attributeName="opacity" values="0;0;0;0;1;1" keyTimes="0;0.3;0.4;0.5;0.55;1" dur="6s" begin={`${delay}s`} repeatCount="indefinite"/>
                                        ENCRYPTED
                                    </text>
                                </g>
                            );
                        })}

                        <rect x="150" y="250" width="200" height="40" rx="6" fill="#1a1a2e" stroke="#ef4444" strokeWidth="2" opacity="0">
                            <animate attributeName="opacity" values="0;0;0;0;0;1;1" keyTimes="0;0.5;0.6;0.7;0.8;0.85;1" dur="6s" repeatCount="indefinite"/>
                        </rect>
                        <text x="250" y="273" textAnchor="middle" fontSize="11" fill="#facc15" fontWeight="bold" opacity="0">
                            <animate attributeName="opacity" values="0;0;0;0;0;1;1" keyTimes="0;0.5;0.6;0.7;0.8;0.85;1" dur="6s" repeatCount="indefinite"/>
                            💰 Pay 5 BTC to decrypt files
                        </text>
                    </svg>
                );

            case 'SQL_INJECTION':
                return (
                    <svg viewBox="0 0 500 300" className={size}>
                        <g transform="translate(80, 150)">
                            <circle r="35" fill="#ef4444" fillOpacity="0.2" stroke="#ef4444" strokeWidth="2" filter="url(#glow)"/>
                            <text y="8" textAnchor="middle" fontSize="28">🦹</text>
                            <text y="60" textAnchor="middle" fontSize="12" fill="#ef4444" fontWeight="bold">Attacker</text>
                        </g>

                        <g transform="translate(420, 150)">
                            <circle r="45" fill="#60a5fa" fillOpacity="0.2" stroke="#60a5fa" strokeWidth="2" filter="url(#glow)"/>
                            <text y="10" textAnchor="middle" fontSize="32">🗄️</text>
                            <text y="70" textAnchor="middle" fontSize="12" fill="#60a5fa" fontWeight="bold">Database</text>
                        </g>

                        <path d="M 115,150 L 375,150" stroke="#ef4444" strokeWidth="3" strokeDasharray="8,4" filter="url(#glow)">
                            <animate attributeName="stroke-dashoffset" from="0" to="-12" dur="0.5s" repeatCount="indefinite"/>
                        </path>

                        <g filter="url(#strong-glow)">
                            <rect x="-80" y="-30" width="160" height="60" rx="6" fill="#1a1a2e" stroke="#ef4444" strokeWidth="2">
                                <animateMotion dur="3s" repeatCount="indefinite" path="M 115,150 L 375,150"/>
                            </rect>
                            <text x="0" y="-8" textAnchor="middle" fontSize="9" fill="#facc15" fontFamily="monospace" fontWeight="bold">
                                <animateMotion dur="3s" repeatCount="indefinite" path="M 115,150 L 375,150"/>
                                ' OR '1'='1' --
                            </text>
                            <text x="0" y="8" textAnchor="middle" fontSize="8" fill="#ef4444">
                                <animateMotion dur="3s" repeatCount="indefinite" path="M 115,150 L 375,150"/>
                                SQL INJECTION
                            </text>
                            <text x="0" y="20" textAnchor="middle" fontSize="7" fill="#9ca3af">
                                <animateMotion dur="3s" repeatCount="indefinite" path="M 115,150 L 375,150"/>
                                Malicious Query
                            </text>
                        </g>

                        <g transform="translate(420, 150)" opacity="0">
                            <animate attributeName="opacity" values="0;0;0;1;1;1" keyTimes="0;0.45;0.5;0.55;0.9;1" dur="6s" repeatCount="indefinite"/>
                            <rect x="-55" y="60" width="110" height="60" rx="6" fill="#1a1a2e" stroke="#facc15" strokeWidth="2" filter="url(#strong-glow)"/>
                            <text y="80" textAnchor="middle" fontSize="9" fill="#facc15" fontWeight="bold">⚠️ ALL DATA</text>
                            <text y="95" textAnchor="middle" fontSize="8" fill="#4ade80">user: admin</text>
                            <text y="108" textAnchor="middle" fontSize="8" fill="#4ade80">pass: ••••••</text>
                        </g>
                    </svg>
                );

            case 'XSS':
                return (
                    <svg viewBox="0 0 500 300" className={size}>
                        <rect x="50" y="30" width="400" height="240" rx="8" fill="#0f1419" stroke="#374151" strokeWidth="2"/>
                        <rect x="50" y="30" width="400" height="30" rx="8" fill="#1f2937"/>
                        <text x="250" y="52" textAnchor="middle" fontSize="12" fill="#9ca3af">Browser Window</text>

                        <g transform="translate(250, 120)">
                            <rect x="-140" y="-40" width="280" height="100" rx="6" fill="#1a1a2e" stroke="#4b5563" strokeWidth="1"/>
                            <text y="-15" textAnchor="middle" fontSize="11" fill="#9ca3af">Comment Section</text>

                            <text y="10" textAnchor="middle" fontSize="10" fill="#4ade80" fontFamily="monospace">
                                Nice website!
                            </text>

                            <text y="35" textAnchor="middle" fontSize="9" fill="#ef4444" fontFamily="monospace" fontWeight="bold">
                                &lt;script&gt;stealCookies()&lt;/script&gt;
                            </text>
                        </g>

                        <g transform="translate(250, 200)" opacity="0">
                            <animate attributeName="opacity" values="0;0;1;1;1" keyTimes="0;0.3;0.35;0.8;1" dur="5s" repeatCount="indefinite"/>
                            <rect x="-100" y="0" width="200" height="50" rx="6" fill="#ef4444" stroke="#991b1b" strokeWidth="2" filter="url(#strong-glow)"/>
                            <text y="25" textAnchor="middle" fontSize="12" fill="#fff" fontWeight="bold">
                                🚨 Script Executed!
                            </text>
                            <text y="40" textAnchor="middle" fontSize="9" fill="#fecaca">
                                Cookies Stolen
                            </text>
                        </g>

                        <g filter="url(#strong-glow)">
                            <circle r="6" fill="#facc15">
                                <animateMotion dur="1.5s" begin="2s" repeatCount="indefinite" path="M 250,170 L 450,170 L 450,30"/>
                                <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.35;0.4;0.85;1" dur="5s" repeatCount="indefinite"/>
                            </circle>
                        </g>

                        <g transform="translate(450, 150)">
                            <circle r="30" fill="#ef4444" fillOpacity="0.2" stroke="#ef4444" strokeWidth="2" opacity="0">
                                <animate attributeName="opacity" values="0;0;0;0;1;1" keyTimes="0;0.4;0.5;0.6;0.65;1" dur="5s" repeatCount="indefinite"/>
                            </circle>
                            <text y="8" textAnchor="middle" fontSize="24" opacity="0">
                                <animate attributeName="opacity" values="0;0;0;0;1;1" keyTimes="0;0.4;0.5;0.6;0.65;1" dur="5s" repeatCount="indefinite"/>
                                🦹
                            </text>
                        </g>
                    </svg>
                );

            case 'DDoS':
                return (
                    <svg viewBox="0 0 500 300" className={size}>
                        <g transform="translate(400, 150)">
                            <circle r="50" fill="#60a5fa" fillOpacity="0.2" stroke="#60a5fa" strokeWidth="3" filter="url(#glow)">
                                <animate attributeName="r" values="50;55;50" dur="2s" repeatCount="indefinite"/>
                            </circle>
                            <text y="12" textAnchor="middle" fontSize="36">🏢</text>
                            <text y="75" textAnchor="middle" fontSize="13" fill="#60a5fa" fontWeight="bold">Target Server</text>

                            <circle r="50" fill="#ef4444" fillOpacity="0" opacity="0">
                                <animate attributeName="opacity" values="0;0;0.5;0.5;0.5" keyTimes="0;0.3;0.35;0.8;1" dur="8s" repeatCount="indefinite"/>
                                <animate attributeName="fill-opacity" values="0;0;0.3;0.3;0.3" keyTimes="0;0.3;0.35;0.8;1" dur="8s" repeatCount="indefinite"/>
                            </circle>

                            <text y="12" textAnchor="middle" fontSize="48" opacity="0">
                                <animate attributeName="opacity" values="0;0;0;1;1" keyTimes="0;0.6;0.7;0.75;1" dur="8s" repeatCount="indefinite"/>
                                💥
                            </text>
                        </g>

                        {[...Array(8)].map((_, i) => {
                            const angle = (i * 45) - 90;
                            const radian = (angle * Math.PI) / 180;
                            const x = 100 + Math.cos(radian) * 80;
                            const y = 150 + Math.sin(radian) * 80;
                            const delay = i * 0.3;

                            return (
                                <g key={i}>
                                    <g transform={`translate(${x}, ${y})`}>
                                        <circle r="20" fill="#ef4444" fillOpacity="0.3" stroke="#ef4444" strokeWidth="2" opacity="0">
                                            <animate attributeName="opacity" values="0;1;1;1;1" keyTimes="0;0.1;0.3;0.8;1" dur="8s" begin={`${delay}s`} repeatCount="indefinite"/>
                                        </circle>
                                        <text y="6" textAnchor="middle" fontSize="18" opacity="0">
                                            <animate attributeName="opacity" values="0;1;1;1;1" keyTimes="0;0.1;0.3;0.8;1" dur="8s" begin={`${delay}s`} repeatCount="indefinite"/>
                                            🤖
                                        </text>
                                    </g>

                                    <path d={`M ${x} ${y} L 400 150`} stroke="#ef4444" strokeWidth="2" strokeDasharray="4,4" opacity="0">
                                        <animate attributeName="opacity" values="0;0;1;1;1" keyTimes="0;0.2;0.25;0.8;1" dur="8s" begin={`${delay}s`} repeatCount="indefinite"/>
                                        <animate attributeName="stroke-dashoffset" from="0" to="-8" dur="0.3s" repeatCount="indefinite"/>
                                    </path>

                                    <g filter="url(#glow)">
                                        <circle r="5" fill="#facc15">
                                            <animateMotion dur="1.5s" begin={`${delay + 2}s`} repeatCount="indefinite" path={`M ${x} ${y} L 400 150`}/>
                                            <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.2;0.25;0.75;1" dur="8s" begin={`${delay}s`} repeatCount="indefinite"/>
                                        </circle>
                                    </g>
                                </g>
                            );
                        })}

                        <text x="250" y="30" textAnchor="middle" fontSize="16" fill="#ef4444" fontWeight="bold" opacity="0">
                            <animate attributeName="opacity" values="0;0;0;1;1" keyTimes="0;0.5;0.6;0.65;1" dur="8s" repeatCount="indefinite"/>
                            ⚠️ SERVER OVERLOADED
                        </text>
                    </svg>
                );

            case 'ZERO_DAY':
                return (
                    <svg viewBox="0 0 500 300" className={size}>
                        <g transform="translate(250, 150)">
                            <rect x="-80" y="-100" width="160" height="200" rx="10" fill="#1a1a2e" stroke="#4b5563" strokeWidth="2"/>
                            <rect x="-80" y="-100" width="160" height="30" fill="#1f2937"/>
                            <text y="-75" textAnchor="middle" fontSize="12" fill="#9ca3af">Application v1.0</text>

                            <rect x="-60" y="-55" width="120" height="8" rx="4" fill="#4ade80"/>
                            <rect x="-60" y="-40" width="120" height="8" rx="4" fill="#4ade80"/>
                            <rect x="-60" y="-25" width="120" height="8" rx="4" fill="#4ade80"/>
                            <rect x="-60" y="-10" width="120" height="8" rx="4" fill="#4ade80"/>

                            <rect x="-60" y="10" width="120" height="60" rx="6" fill="#ef4444" fillOpacity="0.2" stroke="#ef4444" strokeWidth="2" strokeDasharray="4,2" opacity="0">
                                <animate attributeName="opacity" values="0;0;1;1;1" keyTimes="0;0.25;0.3;0.8;1" dur="6s" repeatCount="indefinite"/>
                            </rect>
                            <text y="35" textAnchor="middle" fontSize="10" fill="#ef4444" fontWeight="bold" opacity="0">
                                <animate attributeName="opacity" values="0;0;1;1;1" keyTimes="0;0.25;0.3;0.8;1" dur="6s" repeatCount="indefinite"/>
                                🕳️ ZERO-DAY
                            </text>
                            <text y="50" textAnchor="middle" fontSize="8" fill="#ef4444" opacity="0">
                                <animate attributeName="opacity" values="0;0;1;1;1" keyTimes="0;0.25;0.3;0.8;1" dur="6s" repeatCount="indefinite"/>
                                Unknown Vulnerability
                            </text>
                            <text y="62" textAnchor="middle" fontSize="7" fill="#9ca3af" opacity="0">
                                <animate attributeName="opacity" values="0;0;1;1;1" keyTimes="0;0.25;0.3;0.8;1" dur="6s" repeatCount="indefinite"/>
                                No patch available
                            </text>
                        </g>

                        <g transform="translate(100, 80)" opacity="0">
                            <animate attributeName="opacity" values="0;0;0;1;1;1" keyTimes="0;0.35;0.4;0.45;0.8;1" dur="6s" repeatCount="indefinite"/>
                            <circle r="35" fill="#ef4444" fillOpacity="0.3" stroke="#ef4444" strokeWidth="2" filter="url(#strong-glow)">
                                <animate attributeName="r" values="35;40;35" dur="1.5s" repeatCount="indefinite"/>
                            </circle>
                            <text y="8" textAnchor="middle" fontSize="28">🦹</text>
                            <text y="55" textAnchor="middle" fontSize="11" fill="#ef4444" fontWeight="bold">Attacker</text>
                        </g>

                        <path d="M 135,80 C 180,80 210,110 210,150" stroke="#ef4444" strokeWidth="3" strokeDasharray="8,4" fill="none" opacity="0">
                            <animate attributeName="opacity" values="0;0;0;1;1;1" keyTimes="0;0.35;0.4;0.45;0.8;1" dur="6s" repeatCount="indefinite"/>
                            <animate attributeName="stroke-dashoffset" from="0" to="-12" dur="0.5s" repeatCount="indefinite"/>
                        </path>

                        <g filter="url(#strong-glow)" opacity="0">
                            <animate attributeName="opacity" values="0;0;0;1;1;1" keyTimes="0;0.4;0.45;0.5;0.8;1" dur="6s" repeatCount="indefinite"/>
                            <circle r="8" fill="#facc15">
                                <animateMotion dur="1.5s" begin="3s" repeatCount="indefinite" path="M 135,80 C 180,80 210,110 210,150"/>
                            </circle>
                        </g>

                        <g transform="translate(250, 150)" opacity="0">
                            <animate attributeName="opacity" values="0;0;0;0;0;1;1" keyTimes="0;0.5;0.6;0.65;0.7;0.75;1" dur="6s" repeatCount="indefinite"/>
                            <text y="-115" textAnchor="middle" fontSize="40">💥</text>
                            <text y="130" textAnchor="middle" fontSize="12" fill="#ef4444" fontWeight="bold">EXPLOITED!</text>
                        </g>
                    </svg>
                );

            default:
                return null;
        }
    };

    return (
        <div className={sizeClass}>
            {renderAnimation()}
        </div>
    );
};

export default EnhancedAttackAnimation;