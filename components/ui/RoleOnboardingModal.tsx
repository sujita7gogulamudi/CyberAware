import React from 'react';
import Card from './Card';
import Button from './Button';
import { Icon } from './Icon';
import { motion, AnimatePresence } from 'framer-motion';

interface RoleOnboardingModalProps {
  role: 'attacker' | 'defender';
  onClose: () => void;
  isOpen: boolean;
}

const roleDetails = {
  attacker: {
    title: 'Attack Simulation Role',
    description: 'As an attacker, your goal is to identify and exploit vulnerabilities while avoiding detection. This role helps you understand cyber attack vectors from the perspective of malicious actors.',
    objectives: [
      'Conduct network reconnaissance',
      'Deploy attack payloads',
      'Exfiltrate sensitive data',
      'Learn common attack patterns'
    ],
    icon: 'swords' as const,
    example: [
      '1. Start with "scan" to identify targets',
      '2. Use "deploy" to set up attack infrastructure',
      '3. Execute "inject" or "mitm" commands',
      '4. Finally, try "exfiltrate" command'
    ]
  },
  defender: {
    title: 'Defense Operations Role',
    description: 'As a defender, your mission is to protect the network by monitoring traffic, detecting threats, and responding to security incidents in real-time.',
    objectives: [
      'Monitor network activity',
      'Detect suspicious behavior',
      'Block malicious traffic',
      'Learn defensive techniques'
    ],
    icon: 'shield' as const,
    example: [
      '1. Begin with "monitor" command',
      '2. Use "scan" to check for threats',
      '3. "analyze" suspicious activity',
      '4. "block" malicious IPs'
    ]
  }
};

const RoleOnboardingModal: React.FC<RoleOnboardingModalProps> = ({ role, onClose, isOpen }) => {
  const details = roleDetails[role];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="w-full max-w-2xl mx-4"
          >
            <Card className="p-6 relative">
              <button
                onClick={onClose}
                className="absolute top-4 right-4 text-gray-400 hover:text-white"
              >
                <Icon name="close" className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-4 mb-6">
                <div className="p-3 rounded-lg bg-brand-accent/10">
                  <Icon name={details.icon} className="w-8 h-8 text-brand-accent" />
                </div>
                <h2 className="text-2xl font-bold text-brand-light">{details.title}</h2>
              </div>

              <p className="text-brand-subtle mb-6 leading-relaxed">
                {details.description}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-brand-light mb-3">Learning Objectives</h3>
                  <ul className="space-y-2">
                    {details.objectives.map((objective, index) => (
                      <li key={index} className="flex items-start gap-2 text-brand-subtle">
                        <Icon name="check" className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                        <span>{objective}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-brand-primary-dark p-4 rounded-lg border border-brand-border">
                  <h3 className="text-lg font-semibold text-brand-light mb-3">Example Commands</h3>
                  <ul className="space-y-2 text-sm">
                    {details.example.map((step, index) => (
                      <li key={index} className="text-brand-subtle font-mono">
                        {step}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-8 text-center">
                <Button variant="primary" onClick={onClose}>
                  Got it, let's start
                </Button>
              </div>
            </Card>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default RoleOnboardingModal;