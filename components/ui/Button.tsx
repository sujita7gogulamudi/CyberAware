
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'outline';
    children: React.ReactNode;
    size?: 'sm' | 'md' | 'lg';
}

const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', size = 'md', className, ...props }) => {
    const baseClasses = 'font-bold rounded-md transition-all duration-300 ease-in-out transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed';

    const sizeClasses = {
        sm: 'px-3 py-1 text-sm',
        md: 'px-4 py-2 text-base',
        lg: 'px-6 py-3 text-lg',
    }[size];

    const variantClasses: Record<string, string> = {
        primary: 'bg-brand-accent text-brand-accent-contrast hover:bg-opacity-80',
        secondary: 'bg-transparent text-brand-accent hover:bg-brand-accent hover:text-brand-accent-contrast border border-brand-accent',
        danger: 'bg-red-600 text-white hover:bg-red-700',
        success: 'bg-green-500 text-white hover:bg-green-600',
        outline: 'bg-transparent border border-brand-subtle text-brand-light',
    };

    return (
        <button className={`${baseClasses} ${sizeClasses} ${variantClasses[variant]} ${className || ''}`} {...props}>
            {children}
        </button>
    );
};

export default Button;