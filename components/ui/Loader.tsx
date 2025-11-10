
import React from 'react';

interface LoaderProps {
    message?: string;
    size?: 'sm' | 'md' | 'lg';
}

const Loader: React.FC<LoaderProps> = ({ message = 'Loading...', size = 'md' }) => {
    const sizeClasses = {
        sm: { spinner: 'w-8 h-8 border-3', text: 'text-sm' },
        md: { spinner: 'w-12 h-12 border-4', text: 'text-lg' },
        lg: { spinner: 'w-20 h-20 border-4', text: 'text-xl' },
    }[size];

    return (
        <div className="flex flex-col items-center justify-center space-y-4 text-center h-full">
            <div className={`${sizeClasses.spinner} border-brand-accent border-t-transparent border-solid rounded-full animate-spin`}></div>
            <p className={`${sizeClasses.text} text-brand-accent font-mono`}>{message}</p>
        </div>
    );
};

export default Loader;
