// Updated Card.tsx with onClick support

import React from 'react';

interface CardProps {
    children: React.ReactNode;
    className?: string;
    onClick?: React.MouseEventHandler<HTMLDivElement>;
}

const Card: React.FC<CardProps> = ({ children, className, onClick }) => {
    return (
        <div 
            className={`bg-brand-secondary/50 backdrop-blur-sm border border-brand-accent/20 rounded-lg shadow-xl p-6 md:p-8 transition-all duration-300 hover:border-brand-accent/40 hover:shadow-glow ${className}`}
            onClick={onClick}
        >
            {children}
        </div>
    );
};

export default Card;

// import React from 'react';

// interface CardProps {
//     children: React.ReactNode;
//     className?: string;
// }

// const Card: React.FC<CardProps> = ({ children, className }) => {
//     return (
//         <div className={`bg-brand-secondary/50 backdrop-blur-sm border border-brand-accent/20 rounded-lg shadow-xl p-6 md:p-8 transition-all duration-300 hover:border-brand-accent/40 hover:shadow-glow ${className}`}>
//             {children}
//         </div>
//     );
// };

// export default Card;
