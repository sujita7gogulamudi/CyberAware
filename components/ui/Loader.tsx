
import React from 'react';

interface LoaderProps {
    message?: string;
}

const Loader: React.FC<LoaderProps> = ({ message = 'Loading...' }) => {
    return (
        <div className="flex flex-col items-center justify-center space-y-4 text-center h-full">
            <div className="w-16 h-16 border-4 border-brand-accent border-t-transparent border-solid rounded-full animate-spin"></div>
            <p className="text-xl text-brand-accent font-mono">{message}</p>
        </div>
    );
};

export default Loader;
