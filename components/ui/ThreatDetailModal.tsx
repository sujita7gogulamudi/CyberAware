import React, { useEffect } from 'react';
import { Icon } from './Icon';
import Button from './Button';

interface ThreatDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    threat: {
        type: string;
        title: string;
        description: string;
        detailedExplanation: string;
        realWorldExamples: string[];
        technicalDetails: string;
        preventionSteps: string[];
        detectionSigns: string[];
        impact: string;
    };
    children: React.ReactNode;
}

const ThreatDetailModal: React.FC<ThreatDetailModalProps> = ({ isOpen, onClose, threat, children }) => {
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isOpen) {
                onClose();
            }
        };
        window.addEventListener('keydown', handleEscape);
        return () => window.removeEventListener('keydown', handleEscape);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
            onClick={onClose}
        >
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />

            <div
                className="relative w-full max-w-6xl max-h-[90vh] overflow-y-auto bg-gradient-to-br from-brand-dark via-brand-secondary to-brand-dark border-2 border-brand-accent/30 rounded-xl shadow-2xl animate-scale-in"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="sticky top-0 z-10 bg-brand-dark/95 backdrop-blur-sm border-b border-brand-accent/20 p-6">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                            <h2 className="text-4xl font-bold text-brand-accent font-display mb-2 text-glow">
                                {threat.title}
                            </h2>
                            <p className="text-brand-subtle text-lg">{threat.description}</p>
                        </div>
                        <button
                            onClick={onClose}
                            className="flex-shrink-0 p-2 rounded-lg hover:bg-brand-accent/10 transition-all duration-300 group"
                            aria-label="Close modal"
                        >
                            <Icon name="close" className="w-8 h-8 text-brand-subtle group-hover:text-brand-accent transition-colors duration-300" />
                        </button>
                    </div>
                </div>

                <div className="p-6 space-y-8">
                    <div className="bg-brand-secondary/30 backdrop-blur-sm rounded-xl p-6 border border-brand-accent/20">
                        <h3 className="text-2xl font-bold text-brand-light mb-4 flex items-center gap-3">
                            <Icon name="activity" className="w-7 h-7 text-brand-accent" />
                            Attack Visualization
                        </h3>
                        <div className="bg-brand-dark/50 rounded-lg p-8 min-h-[300px] flex items-center justify-center border border-brand-accent/10">
                            {children}
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="bg-gradient-to-br from-brand-secondary/40 to-brand-secondary/20 backdrop-blur-sm rounded-xl p-6 border border-brand-accent/20 hover:border-brand-accent/40 transition-all duration-300">
                            <h3 className="text-xl font-bold text-brand-light mb-4 flex items-center gap-3">
                                <Icon name="book" className="w-6 h-6 text-blue-400" />
                                How It Really Works
                            </h3>
                            <p className="text-brand-subtle leading-relaxed whitespace-pre-line">
                                {threat.detailedExplanation}
                            </p>
                        </div>

                        <div className="bg-gradient-to-br from-brand-secondary/40 to-brand-secondary/20 backdrop-blur-sm rounded-xl p-6 border border-brand-accent/20 hover:border-brand-accent/40 transition-all duration-300">
                            <h3 className="text-xl font-bold text-brand-light mb-4 flex items-center gap-3">
                                <Icon name="code" className="w-6 h-6 text-purple-400" />
                                Technical Details
                            </h3>
                            <p className="text-brand-subtle leading-relaxed font-mono text-sm whitespace-pre-line">
                                {threat.technicalDetails}
                            </p>
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-red-500/10 to-orange-500/10 backdrop-blur-sm rounded-xl p-6 border border-red-500/30">
                        <h3 className="text-xl font-bold text-red-400 mb-4 flex items-center gap-3">
                            <Icon name="alert" className="w-6 h-6" />
                            Real-World Impact
                        </h3>
                        <p className="text-brand-subtle mb-4 leading-relaxed">{threat.impact}</p>
                        <div className="space-y-2">
                            <h4 className="font-semibold text-red-300 text-sm">Notable Examples:</h4>
                            <ul className="space-y-2">
                                {threat.realWorldExamples.map((example, idx) => (
                                    <li key={idx} className="flex items-start gap-2 text-brand-subtle text-sm">
                                        <span className="text-red-400 mt-1">▸</span>
                                        <span>{example}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 backdrop-blur-sm rounded-xl p-6 border border-green-500/30">
                            <h3 className="text-xl font-bold text-green-400 mb-4 flex items-center gap-3">
                                <Icon name="shield" className="w-6 h-6" />
                                Prevention Steps
                            </h3>
                            <ul className="space-y-3">
                                {threat.preventionSteps.map((step, idx) => (
                                    <li key={idx} className="flex items-start gap-3 group">
                                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-green-500/20 border border-green-500/40 flex items-center justify-center text-green-400 text-xs font-bold group-hover:bg-green-500/30 transition-colors duration-200">
                                            {idx + 1}
                                        </span>
                                        <span className="text-brand-subtle text-sm leading-relaxed pt-0.5">{step}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="bg-gradient-to-br from-yellow-500/10 to-amber-500/10 backdrop-blur-sm rounded-xl p-6 border border-yellow-500/30">
                            <h3 className="text-xl font-bold text-yellow-400 mb-4 flex items-center gap-3">
                                <Icon name="eye" className="w-6 h-6" />
                                Detection Signs
                            </h3>
                            <ul className="space-y-3">
                                {threat.detectionSigns.map((sign, idx) => (
                                    <li key={idx} className="flex items-start gap-3 text-brand-subtle text-sm">
                                        <Icon name="alert" className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" />
                                        <span className="leading-relaxed">{sign}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    <div className="flex justify-center pt-4">
                        <Button onClick={onClose} variant="primary" className="px-8">
                            Got It!
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ThreatDetailModal;
