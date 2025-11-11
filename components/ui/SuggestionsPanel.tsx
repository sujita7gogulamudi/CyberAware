import React from 'react';

interface Suggestion {
  id: string;
  title: string;
  description: string;
  actionLabel?: string;
  exampleChat?: string;
}

interface SuggestionsPanelProps {
  title?: string;
  suggestions: Suggestion[];
  onAction?: (id: string) => void;
  onPrefillChat?: (text: string) => void;
}

const SuggestionsPanel: React.FC<SuggestionsPanelProps> = ({ title = 'Next steps', suggestions, onAction, onPrefillChat }) => {
  return (
    <div className="bg-gray-900 p-4 rounded-lg border border-gray-700 shadow-md">
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-semibold text-lg">{title}</h4>
        <div className="text-sm text-gray-400">Interactive</div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {suggestions.map(s => (
          <div key={s.id} className="p-3 bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-lg hover:scale-[1.01] transition-transform duration-200">
            <div className="flex items-start justify-between">
              <div>
                <div className="font-medium text-sm mb-1">{s.title}</div>
                <div className="text-xs text-gray-400 mb-3">{s.description}</div>
                <div className="flex gap-2">
                  {s.actionLabel && (
                    <button onClick={() => onAction?.(s.id)} className="px-3 py-1 text-xs bg-cyber-neon-pink text-black rounded hover:brightness-95">{s.actionLabel}</button>
                  )}

                  {s.exampleChat && (
                    <button onClick={() => onPrefillChat?.(s.exampleChat || '')} className="px-3 py-1 text-xs bg-cyber-neon-blue text-white rounded">Use in chat</button>
                  )}
                </div>
              </div>

              <div className="text-2xl ml-3">{/* small decorative icon slot */}
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-600 to-indigo-600 flex items-center justify-center text-white">⚡</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 text-xs text-gray-500">Tip: click an action to run it, or use "Use in chat" to prefill the support/chat composer.</div>
    </div>
  );
};

export default SuggestionsPanel;
