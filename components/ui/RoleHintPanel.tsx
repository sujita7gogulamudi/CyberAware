import React from 'react';
import { Icon } from './Icon';

interface RoleHintPanelProps {
  role: 'attacker' | 'defender';
  phase: string;
  suggestedActions: string[];
}

const RoleHintPanel: React.FC<RoleHintPanelProps> = ({ role, phase, suggestedActions }) => {
  const isAttacker = role === 'attacker';
  
  return (
    <div 
      className={`p-4 rounded-lg border ${
        isAttacker 
          ? 'bg-rose-900/80 border-rose-700 text-rose-200' 
          : 'bg-blue-900/80 border-blue-700 text-blue-200'
      }`}
    >
      <div className="flex items-center gap-3 mb-3">
        <Icon 
          name={isAttacker ? 'swords' : 'shield'} 
          className="w-5 h-5" 
        />
        <h3 className="font-bold">{role.charAt(0).toUpperCase() + role.slice(1)} Status</h3>
      </div>

      <div className="mb-3">
        <div className="text-sm opacity-80">Current Phase:</div>
        <div className="font-mono">{phase}</div>
      </div>

      <div className="mb-2">
        <div className="text-sm opacity-80">Suggested Commands (enter in terminal):</div>
        <div className="flex flex-wrap gap-2 mt-2">
          {suggestedActions.map((action, index) => (
            <div
              key={index}
              className={`font-mono text-xs px-2 py-1 rounded ${isAttacker ? 'bg-rose-800/60 text-rose-200' : 'bg-blue-800/60 text-blue-200'}`}
            >
              {action}
            </div>
          ))}
        </div>
      </div>

      <p className="text-sm mt-4 opacity-70">
        {isAttacker
          ? 'Tip: Progress through reconnaissance, deployment, and exfiltration phases carefully.'
          : 'Tip: Monitor network activity, analyze suspicious behavior, and respond quickly to threats.'}
      </p>
    </div>
  );
};

export default RoleHintPanel;