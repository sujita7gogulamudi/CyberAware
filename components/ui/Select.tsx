import React from 'react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    // Custom props, if any, can be added here
}

const Select: React.FC<SelectProps> = ({ className, children, ...props }) => {
    const baseClasses = "w-full p-3 bg-brand-primary border border-brand-subtle rounded-lg text-brand-light focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition";
    
    return (
        <select className={`${baseClasses} ${className}`} {...props}>
            {children}
        </select>
    );
};

export default Select;
