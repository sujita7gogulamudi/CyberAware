
import React from 'react';
import { Icon } from './Icon';

interface ThemeToggleProps {
    theme: 'light' | 'dark';
    onToggle: () => void;
}

const ThemeToggle: React.FC<ThemeToggleProps> = ({ theme, onToggle }) => {
    return (
        <button
            onClick={onToggle}
            className="fixed top-4 right-4 z-50 p-2 rounded-full bg-brand-secondary text-brand-subtle hover:text-brand-light border border-brand-subtle/20 transition-colors"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
            {theme === 'light' ? (
                <Icon name="moon" className="w-6 h-6" />
            ) : (
                <Icon name="sun" className="w-6 h-6" />
            )}
        </button>
    );
};

export default ThemeToggle;
