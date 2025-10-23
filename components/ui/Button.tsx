
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger' | 'success';
    children: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', className, ...props }) => {
    const baseClasses = 'px-6 py-3 font-bold rounded-md text-lg transition-all duration-300 ease-in-out transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed';

    const variantClasses = {
        primary: 'bg-brand-accent text-brand-accent-contrast hover:bg-opacity-80',
        secondary: 'bg-transparent text-brand-accent hover:bg-brand-accent hover:text-brand-accent-contrast border border-brand-accent',
        danger: 'bg-red-600 text-white hover:bg-red-700',
        success: 'bg-green-500 text-white hover:bg-green-600',
    };

    return (
        <button className={`${baseClasses} ${variantClasses[variant]} ${className}`} {...props}>
            {children}
        </button>
    );
};

export default Button;