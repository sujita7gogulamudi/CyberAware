import React from 'react';
import Button from './Button';
import { Icon } from './Icon';

interface AnalysisSubmitProps {
    onSubmit: (isSafeSubmission: boolean) => void;
    hasSelection: boolean;
}

const AnalysisSubmit: React.FC<AnalysisSubmitProps> = ({ onSubmit, hasSelection }) => {
    return (
        <div className="space-y-3 mt-4 border-t border-brand-subtle/20 pt-4">
             <p className="text-sm text-brand-subtle text-center mb-3">After selecting all suspicious items, submit your analysis.</p>
            <Button 
                onClick={() => onSubmit(false)} 
                variant="primary" 
                className="w-full flex items-center justify-center gap-2"
                disabled={!hasSelection}
                title={!hasSelection ? "Select at least one red flag to submit" : ""}
            >
                <Icon name="submit" className="w-5 h-5" />
                Submit Selections
            </Button>
            <Button onClick={() => onSubmit(true)} variant="success" className="w-full flex items-center justify-center gap-2">
                 <Icon name="check" className="w-5 h-5" />
                This Looks Safe
            </Button>
        </div>
    );
};

export default AnalysisSubmit;
