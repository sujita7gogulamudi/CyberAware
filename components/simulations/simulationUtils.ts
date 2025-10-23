export const getFlagClasses = (
    id: string,
    selectedIds: string[],
    allFlagIds: string[],
    isSubmitted: boolean
): string => {
    if (isSubmitted) {
        const isAFlag = allFlagIds.includes(id);
        const isSelected = selectedIds.includes(id);

        if (isAFlag && isSelected) {
            return 'bg-green-500/30 border border-green-500 ring-2 ring-green-500/50 cursor-default'; // Correctly identified
        }
        if (isAFlag && !isSelected) {
            return 'bg-yellow-500/30 border border-yellow-500 ring-2 ring-yellow-500/50 cursor-default animate-pulse'; // Missed
        }
        if (!isAFlag && isSelected) {
            return 'bg-red-500/30 border border-red-500 ring-2 ring-red-500/50 cursor-default'; // Incorrectly selected (not a flag)
        }
        return 'cursor-default';
    } else {
        if (selectedIds.includes(id)) {
            return 'bg-brand-accent/30 border border-brand-accent cursor-pointer'; // Selected
        }
        // Only make actual potential flags hoverable to guide the user
        if (allFlagIds.includes(id) || id.includes('sender') || id.includes('subject') || id.includes('profile') || id.includes('qr-code') || id.includes('url') || id.includes('context')) {
            return 'hover:bg-brand-subtle/20 cursor-pointer transition-colors duration-200';
        }
        return 'cursor-default';
    }
};