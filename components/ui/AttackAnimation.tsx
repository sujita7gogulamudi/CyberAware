import React from 'react';

type AttackType = 'PHISHING' | 'MITM' | 'BITB' | 'RANSOMWARE';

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
                            
                            <g id="user-icon-phishing">
                                <rect x="-12" y="-9" width="24" height="18" rx="2" strokeWidth="2" stroke="currentColor" fill="none"/>
                                <line x1="-14" y1="13" x2="14" y2="13" strokeWidth="2" stroke="currentColor" />
                            </g>
                             
                            <g id="stolen-key-icon">
                                 <path d="M-2 -1 L-2 -3 L0 -3 L0 -1 Z M2 -1 L2 -3 L4 -3 L4 -1 Z M-1 0 L5 0 L5 2 L6 2 L6 3 L5 3 L5 4 L-1 4 Z M-2 1.5 a 1.5 1.5 0 1 0 0 3 a 1.5 1.5 0 1 0 0-3" />
                            </g>
                        </defs>
                        
                        {/* Nodes */}
                        <g transform="translate(75 120)" className="svg-glow" style={{ color: '#ef4444'}}>
                            <circle cx="0" cy="0" r="30" fill="rgb(var(--color-secondary)/0.2)" stroke="currentColor" strokeWidth="2"/>
                            <text x="-3" y="5" fill="rgb(var(--color-text-base))" textAnchor="middle" fontSize="12" className="font-mono">&gt;_</text>
                            <text x="0" y="45" fill="rgb(var(--color-text-base))" textAnchor="middle" fontSize="12">Attacker</text>
                             {/* Stolen credentials icon appears here */}
                             <g fill="#facc15" className="svg-glow" style={{color: '#facc15'}}>
                                <use href="#stolen-key-icon" transform="translate(15 0) scale(0.8)">
                                    <animate attributeName="opacity" values="0;0;0;0;0;0;1;1;0" dur="8s" repeatCount="indefinite" />
                                </use>
                            </g>
                        </g>
                        <g transform="translate(325 120)" style={{ color: '#4ade80' }}>
                             <circle cx="0" cy="0" r="30" fill="rgb(var(--color-secondary)/0.2)" stroke="currentColor" strokeWidth="2"/>
                             <use href="#user-icon-phishing" />
                             <text x="0" y="45" fill="rgb(var(--color-text-base))" textAnchor="middle" fontSize="12">User</text>
                             <circle cx="0" cy="0" r="30" fill="transparent">
                                 <animate 
                                    attributeName="fill" 
                                    values="transparent; #4ade8033; transparent; transparent" 
                                    keyTimes="0; 0.25; 0.375; 1" 
                                    dur="8s" 
                                    repeatCount="indefinite" />
                             </circle>
                        </g>

                        {/* Dashed Paths */}
                        <path d="M 100,120 C 150,70 250,70 300,120" stroke="rgb(var(--color-accent))" strokeWidth="1.5" fill="none" className="phishing-path" />
                        <path d="M 275,130 C 225,190 150,190 100,120" stroke="#facc15" strokeWidth="1.5" fill="none" className="phishing-path" style={{ animationDirection: 'reverse' }}>
                            <animate attributeName="opacity" values="0;0;0;1;1;1;1;0" dur="8s" repeatCount="indefinite" />
                        </path>

                        {/* 1. Email Packet travels to user */}
                        <g fill="rgb(var(--color-accent))" className="svg-glow" style={{color: 'rgb(var(--color-accent))'}}>
                            <rect x="-5" y="-5" width="10" height="10" rx="2">
                                <animateMotion dur="2s" begin="0s" fill="freeze" repeatCount="indefinite">
                                    <mpath href="#phishing-path-to-user" />
                                </animateMotion>
                                <animate attributeName="opacity" values="0;1;1;0;0;0;0;0" dur="8s" repeatCount="indefinite" />
                            </rect>
                        </g>
                        
                        {/* 2. Fake Browser Window Appears */}
                        <g>
                            <animate 
                                attributeName="opacity" 
                                values="0;0;0;1;1;0;0;0" 
                                dur="8s" 
                                repeatCount="indefinite" />
                            <rect x="175" y="80" width="120" height="70" rx="3" fill="rgb(var(--color-secondary))" stroke="#ef4444" strokeWidth="1.5" />
                            <rect x="175" y="80" width="120" height="15" fill="rgb(var(--color-primary))" />
                            <g stroke="#ef4444" strokeWidth="1.5" fill="none" strokeLinecap="round">
                                <path d="M184 86 a 4 4 0 0 1 8 0" /> 
                                <rect x="182" y="89" width="12" height="7" rx="1" fill="#ef4444" />
                            </g>
                        </g>

                        {/* 3. Credentials Packet travels back to attacker */}
                        <g fill="#facc15" className="svg-glow" style={{color: '#facc15'}}>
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
                                <line x1="-8" y1="5" x2="8"y2="5" strokeWidth="1.5" />
                            </g>
                            <g id="attacker-icon-mitm">
                                <path d="M -8,-5 C -12,0 -12,8 0,10 C 12,8 12,0 8,-5 L 5,-8 L 0,-10 L -5,-8 Z" strokeWidth="1.5" />
                                <circle cx="-5" cy="-2" r="2" fill="currentColor" />
                                <circle cx="5" cy="-2" r="2" fill="currentColor" />
                            </g>
                        </defs>

                        {/* Nodes */}
                        <g transform="translate(50 85)" className="svg-glow" style={{ color: '#4ade80' }}>
                            <circle cx="0" cy="0" r="25" fill="rgb(var(--color-secondary)/0.3)" stroke="currentColor" strokeWidth="2"/>
                            <use href="#user-icon-mitm" stroke="currentColor" fill="none" />
                            <text x="0" y="45" fill="rgb(var(--color-text-base))" textAnchor="middle" fontSize="12">User</text>
                        </g>
                        <g transform="translate(350 85)" className="svg-glow" style={{ color: '#60a5fa' }}>
                            <circle cx="0" cy="0" r="25" fill="rgb(var(--color-secondary)/0.3)" stroke="currentColor" strokeWidth="2"/>
                            <use href="#server-icon-mitm" stroke="currentColor" fill="none" />
                            <text x="0" y="45" fill="rgb(var(--color-text-base))" textAnchor="middle" fontSize="12">Server</text>
                        </g>
                        <g transform="translate(200 180)" className="svg-glow" style={{ color: '#ef4444' }}>
                            <g>
                                 <animateTransform attributeName="transform" type="scale" values="1;1;1;1.1;1;1;1;1;1;1;1" dur="9s" repeatCount="indefinite" begin="0s"/>
                                 <animate attributeName="opacity" values="0;1;1;1;1;1;1;1;0" dur="9s" begin="0s" repeatCount="indefinite" />
                                <circle cx="0" cy="0" r="25" fill="rgb(var(--color-secondary)/0.3)" stroke="currentColor" strokeWidth="2"/>
                                <use href="#attacker-icon-mitm" stroke="currentColor" fill="none" />
                                <text x="0" y="45" fill="rgb(var(--color-text-base))" textAnchor="middle" fontSize="12">Attacker</text>
                            </g>
                        </g>

                        {/* Secure Connection Path */}
                        <path id="secure-path" d="M 75,85 L 325,85" stroke="#4ade80" strokeWidth="2.5" strokeLinecap="round" className="anim-data-path" style={{animationDuration: '2s'}}>
                            <animate attributeName="opacity" values="1;0;0;0;0;0;0;0;1" dur="9s" repeatCount="indefinite" begin="0s"/>
                        </path>

                        {/* Insecure Connection Paths */}
                        <path d="M 75,85 C 100,180 150,180 200,180" stroke="#ef4444" strokeWidth="2.5" fill="transparent" strokeLinecap="round" className="anim-data-path">
                            <animate attributeName="opacity" values="0;0;1;1;1;1;1;1;0" dur="9s" repeatCount="indefinite" begin="0s"/>
                        </path>
                        <path d="M 200,180 C 250,180 300,180 325,85" stroke="#ef4444" strokeWidth="2.5" fill="transparent" strokeLinecap="round" className="anim-data-path">
                             <animate attributeName="opacity" values="0;0;1;1;1;1;1;1;0" dur="9s" repeatCount="indefinite" begin="0s"/>
                        </path>

                        {/* Data Packet */}
                        <rect x="-5" y="-5" width="10" height="10" rx="2" fill="#facc15" className="svg-glow" style={{ color: '#facc15' }}>
                            <animateMotion dur="2s" begin="4s" repeatCount="indefinite" fill="freeze" path="M 75,85 C 100,180 150,180 200,180" />
                            <animate attributeName="opacity" values="0;0;0;0;1;1;0;0;0" dur="9s" begin="0s" repeatCount="indefinite"/>
                        </rect>
                        <rect x="-5" y="-5" width="10" height="10" rx="2" fill="#facc15" className="svg-glow" style={{ color: '#facc15' }}>
                            <animateMotion dur="2s" begin="6.5s" repeatCount="indefinite" fill="freeze" path="M 200,180 C 250,180 300,180 325,85" />
                             <animate attributeName="opacity" values="0;0;0;0;0;0;1;1;0" dur="9s" begin="0s" repeatCount="indefinite"/>
                        </rect>
                    </svg>
                );

            case 'BITB':
                return (
                    <svg viewBox="0 0 400 220" className="w-full h-full">
                        {/* Main Browser Window */}
                        <rect x="10" y="10" width="380" height="200" rx="8" fill="rgb(var(--color-secondary)/0.1)" stroke="rgb(var(--color-text-subtle))" strokeWidth="1" />
                        <rect x="10" y="10" width="380" height="30" fill="rgb(var(--color-primary)/0.5)" rx="8" ry="8" />
                        <circle cx="25" cy="25" r="5" fill="#ef4444" />
                        <circle cx="45" cy="25" r="5" fill="#facc15" />
                        <circle cx="65" cy="25" r="5" fill="#4ade80" />
                        <rect x="80" y="20" width="200" height="10" rx="5" fill="rgb(var(--color-secondary)/0.5)" />
                        <text x="90" y="28" fill="rgb(var(--color-text-subtle))" fontSize="8">https://docu-sharc.com</text>

                        {/* Fake Popup Window with continuous jiggle and glow */}
                        <g className="anim-bitb-fake-window">
                             <rect x="100" y="50" width="200" height="130" rx="5" fill="rgb(var(--color-secondary)/0.8)" stroke="rgb(var(--color-accent))" strokeWidth="2" className="anim-bitb-boundary svg-glow" style={{ color: 'rgb(var(--color-accent))' }}/>
                             <rect x="100" y="50" width="200" height="20" fill="rgb(var(--color-primary)/0.8)" />
                             <text x="110" y="64" fill="rgb(var(--color-text-base))" fontSize="8">Sign in to your account</text>
                            
                             <g transform="translate(115, 80)">
                                <rect x="0" y="0" width="8" height="8" fill="#F25022" />
                                <rect x="9" y="0" width="8" height="8" fill="#7FBA00" />
                                <rect x="0" y="9" width="8" height="8" fill="#00A4EF" />
                                <rect x="9" y="9" width="8" height="8" fill="#FFB900" />
                                <text x="22" y="12" fill="rgb(var(--color-text-base))" fontSize="10" fontWeight="bold">Sign in</text>
                             </g>

                             <rect x="115" y="110" width="170" height="10" rx="2" fill="rgb(var(--color-primary))" />
                             <rect x="115" y="130" width="170" height="10" rx="2" fill="rgb(var(--color-primary))" />
                             <rect x="225" y="150" width="60" height="20" rx="3" fill="rgb(var(--color-accent))" />
                             <text x="255" y="163" fill="rgb(var(--color-accent-contrast))" textAnchor="middle" fontSize="10" fontWeight="bold">Sign in</text>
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
        }
    }

    return (
        <div className="w-full h-full">
            {renderAnimation()}
        </div>
    );
};

export default AttackAnimation;