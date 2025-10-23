import React, { useEffect, useRef } from 'react';
import { RedFlag } from '../../types';

interface InteractiveBodyProps {
    body: string;
    onToggleFlag: (id: string) => void;
    selectedFlagIds: string[];
    redFlags: RedFlag[];
    isSubmitted: boolean;
}

const InteractiveBody: React.FC<InteractiveBodyProps> = ({ body, onToggleFlag, selectedFlagIds, redFlags, isSubmitted }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const allFlagIds = redFlags.map(f => f.id);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const handleClick = (e: MouseEvent) => {
            if (isSubmitted) {
                e.preventDefault();
                return;
            };
            
            let target = e.target as HTMLElement;
            // Traverse up the DOM tree to find a potential flag target
            while (target && target !== container) {
                const flagId = target.dataset.flagId;
                if (flagId) {
                    e.preventDefault(); // Prevent link navigation
                    onToggleFlag(flagId);
                    return;
                }
                target = target.parentElement as HTMLElement;
            }
        };

        container.addEventListener('click', handleClick);

        return () => {
            container.removeEventListener('click', handleClick);
        };
    }, [onToggleFlag, isSubmitted, body]);


    // Imperatively update styles to avoid re-rendering dangerouslySetInnerHTML
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        // Clear all previous styles
        container.querySelectorAll('.flag-selected, .flag-correct, .flag-missed').forEach(el => {
            el.classList.remove('flag-selected', 'flag-correct', 'flag-missed');
        });

        if (isSubmitted) {
            // Apply feedback styles
            allFlagIds.forEach(id => {
                const isSelected = selectedFlagIds.includes(id);
                const element = container.querySelector(`[data-flag-id="${id}"]`);
                if (element) {
                    element.classList.add(isSelected ? 'flag-correct' : 'flag-missed');
                }
            });
        } else {
            // Apply selection styles
            selectedFlagIds.forEach(id => {
                 const element = container.querySelector(`[data-flag-id="${id}"]`);
                 if (element) {
                    element.classList.add('flag-selected');
                 }
            });
        }

    }, [selectedFlagIds, isSubmitted, body, allFlagIds]);

    return (
        <>
            <style>{`
                .flag-selected { background-color: rgba(99, 102, 241, 0.5); border-radius: 4px; cursor: pointer; }
                .flag-correct { background-color: rgba(74, 222, 128, 0.5); border-radius: 4px; }
                .flag-missed { background-color: rgba(250, 204, 21, 0.5); border-radius: 4px; }
            `}</style>
            <div
                ref={containerRef}
                className="prose prose-sm prose-invert prose-a:text-blue-400 hover:prose-a:text-blue-300 max-w-none"
                dangerouslySetInnerHTML={{ __html: body }}
            />
        </>
    );
};

export default InteractiveBody;
