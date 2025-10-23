import React from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { Icon } from '../ui/Icon';
import AttackAnimation from '../ui/AttackAnimation';

interface ThreatIntelScreenProps {
    onBack: () => void;
}

const attacks = [
    {
        type: 'PHISHING',
        title: 'Phishing',
        description: 'A fraudulent attempt to obtain sensitive information such as usernames, passwords, and credit card details by disguising as a trustworthy entity in an electronic communication.',
        howItWorks: 'Attackers send deceptive emails, SMS messages (Smishing), or use QR codes (Quishing) that lead to malicious websites. These sites often mimic legitimate login pages to steal credentials.',
        defense: 'Always verify the sender and scrutinize URLs before clicking. Be wary of urgent or threatening language. Use multi-factor authentication (MFA) wherever possible.'
    },
    {
        type: 'MITM',
        title: 'Man-in-the-Middle (MitM)',
        description: 'An attack where the attacker secretly relays and possibly alters the communications between two parties who believe they are directly communicating with each other.',
        howItWorks: 'An attacker positions themselves between a user and a legitimate service, often on unsecured Wi-Fi. They intercept all communication, allowing them to read, inject, and modify data without either party knowing.',
        defense: 'Avoid unsecured public Wi-Fi. Look for HTTPS (the lock icon) on all websites. Use a reputable VPN to encrypt your network traffic.'
    },
    {
        type: 'BITB',
        title: 'Browser-in-the-Browser (BitB)',
        description: 'A sophisticated phishing technique where attackers create a fake, but pixel-perfect, browser window within a real browser window to simulate a legitimate SSO pop-up.',
        howItWorks: 'A user clicks a link, and the malicious page uses HTML/CSS to draw a fake pop-up window. This window looks exactly like a real SSO prompt from Google, Microsoft, etc., but it is just part of the webpage, designed to steal credentials.',
        defense: 'Try to drag the "pop-up" window. A real SSO window is a separate system window and can be moved anywhere on your screen. A fake BitB window is trapped within the parent browser tab.'
    },
    {
        type: 'RANSOMWARE',
        title: 'Ransomware',
        description: 'A type of malicious software designed to block access to a computer system until a sum of money is paid.',
        howItWorks: 'Ransomware encrypts the victim\'s files, making them inaccessible. The attackers then demand a ransom, usually in cryptocurrency, in exchange for the decryption key.',
        defense: 'Maintain regular, offline backups of important data. Be cautious of email attachments and software downloads. Keep your operating system and antivirus software updated.'
    },
];


const ThreatIntelScreen: React.FC<ThreatIntelScreenProps> = ({ onBack }) => {
    return (
        <div className="w-full max-w-5xl mx-auto animate-fade-in-down p-4">
            <header className="text-center mb-10">
                <div className="flex justify-center items-center gap-4 mb-2">
                     <Icon name="brain" className="w-12 h-12 text-brand-accent" />
                     <h1 className="text-5xl font-bold text-brand-light tracking-tight font-display text-glow">Threat Intel Hub</h1>
                </div>
                <p className="text-lg text-brand-subtle font-mono">Visualizing the mechanics of modern cyber attacks.</p>
            </header>

            <div className="space-y-12">
                {attacks.map((attack, index) => (
                    <Card key={attack.type} className="overflow-hidden !p-0">
                        <div className={`flex flex-col md:flex-row gap-0 items-stretch`}>
                            <div className={`md:w-2/5 p-6 flex items-center justify-center grid-bg border-brand-accent/10 ${index % 2 !== 0 ? 'md:order-2 md:border-l' : 'md:border-r'}`}>
                                <AttackAnimation attackType={attack.type as any} />
                            </div>
                            <div className={`md:w-3/5 p-8`}>
                                <h2 className="text-3xl font-bold text-brand-accent font-display mb-3">{attack.title}</h2>
                                <p className="text-brand-subtle mb-6">{attack.description}</p>
                                <div className="border-l-4 border-brand-accent/50 pl-4 space-y-4 text-sm">
                                    <div>
                                        <h3 className="font-bold text-brand-light flex items-center gap-2 mb-1"><Icon name="info" className="w-5 h-5"/>How It Works:</h3>
                                        <p className="text-brand-subtle">{attack.howItWorks}</p>
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-brand-light flex items-center gap-2 mb-1"><Icon name="shield" className="w-5 h-5"/>Defense & Detection:</h3>
                                        <p className="text-brand-subtle">{attack.defense}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>
            
            <div className="text-center mt-12">
                <Button onClick={onBack} variant="secondary">Back to Home</Button>
            </div>
        </div>
    );
};

export default ThreatIntelScreen;
