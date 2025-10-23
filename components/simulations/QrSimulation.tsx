import React, { useState } from 'react';
import { QrContent, RedFlag } from '../../types';
import Card from '../ui/Card';
import { getFlagClasses } from './simulationUtils';
import Button from '../ui/Button';
import { Icon } from '../ui/Icon';
import InteractiveBody from './InteractiveBody';

interface QrSimulationProps {
    content: QrContent;
    redFlags: RedFlag[];
    selectedFlagIds: string[];
    onToggleFlag: (id: string) => void;
    isSubmitted: boolean;
}

const QrSimulation: React.FC<QrSimulationProps> = ({ content, redFlags, selectedFlagIds, onToggleFlag, isSubmitted }) => {
    const [isScanned, setIsScanned] = useState(false);
    const allFlagIds = redFlags.map(f => f.id);
    
    const urlFlagId = 'suspicious-url';

    const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(content.destinationUrl)}&size=200x200&bgcolor=ffffff&color=000000&qzone=1`;

    const handleScan = () => {
        if (!isSubmitted) {
            setIsScanned(true);
        }
    };

    return (
        <Card className="flex flex-col items-center justify-center p-8 h-full">
            <h2 className="text-xl font-bold text-brand-light text-center mb-2">QR Code Investigation</h2>
            <div className="text-brand-subtle text-center mb-6">
                <InteractiveBody
                    body={content.context}
                    onToggleFlag={onToggleFlag}
                    selectedFlagIds={selectedFlagIds}
                    redFlags={redFlags}
                    isSubmitted={isSubmitted}
                />
            </div>
            
            <div className="p-2 rounded-lg bg-white shadow-lg mb-6">
                <img 
                    src={qrApiUrl} 
                    alt="Scannable QR Code for simulation" 
                    width="200" 
                    height="200"
                />
            </div>

            {!isScanned ? (
                <Button onClick={handleScan} variant="primary" className="flex items-center gap-2">
                    <Icon name="scan" className="w-6 h-6" />
                    Simulate Scan
                </Button>
            ) : (
                <div className="w-full max-w-md text-center">
                    <h3 className="text-brand-accent font-mono mb-2">Scan Result: Destination URL</h3>
                    <div
                        data-flag-id={urlFlagId}
                        onClick={() => !isSubmitted && onToggleFlag(urlFlagId)}
                        className={`p-3 bg-brand-primary rounded border border-brand-subtle/20 font-mono break-all text-lg ${getFlagClasses(urlFlagId, selectedFlagIds, allFlagIds, isSubmitted)}`}
                    >
                        {content.destinationUrl}
                    </div>
                </div>
            )}

            <p className="text-xs text-brand-subtle/50 mt-4 text-center">
                {isScanned 
                    ? "Select the URL or context if you believe it's a red flag." 
                    : "Use the scan simulation to reveal the destination URL."}
            </p>
        </Card>
    );
};

export default QrSimulation;