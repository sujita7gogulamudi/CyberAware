import React from 'react';
import { RedFlag } from '../../types';
import { Icon } from '../ui/Icon';
import Card from '../ui/Card';

interface SuspiciousSectionFeedbackProps {
  selectedFlags: RedFlag[];
  missedFlags: RedFlag[];
  totalScore: number;
  maxScore: number;
}

const SuspiciousSectionFeedback: React.FC<SuspiciousSectionFeedbackProps> = ({
  selectedFlags,
  missedFlags,
  totalScore,
  maxScore,
}) => {
  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="mb-6">
          <h3 className="text-xl font-semibold mb-2 flex items-center">
            <Icon name="trophy" className="w-6 h-6 mr-2 text-primary-500" />
            Score: {totalScore}/{maxScore}
          </h3>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div
              className="bg-primary-500 rounded-full h-2 transition-all duration-500"
              style={{ width: `${(totalScore / maxScore) * 100}%` }}
            />
          </div>
        </div>

        <div className="space-y-4">
          {selectedFlags.length > 0 && (
            <div>
              <h4 className="text-lg font-medium mb-2 flex items-center text-green-500">
                <Icon name="check" className="w-5 h-5 mr-2" />
                Correctly Identified
              </h4>
              <ul className="space-y-2 pl-7">
                {selectedFlags.map((flag) => (
                  <li key={flag.id} className="text-sm flex items-start">
                    <span className="w-2 h-2 bg-green-500 rounded-full mt-1.5 -ml-4 mr-2" />
                    {flag.description}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {missedFlags.length > 0 && (
            <div>
              <h4 className="text-lg font-medium mb-2 flex items-center text-red-500">
                <Icon name="alert" className="w-5 h-5 mr-2" />
                Missed Indicators
              </h4>
              <ul className="space-y-2 pl-7">
                {missedFlags.map((flag) => (
                  <li key={flag.id} className="text-sm flex items-start">
                    <span className="w-2 h-2 bg-red-500 rounded-full mt-1.5 -ml-4 mr-2" />
                    {flag.description}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="text-xl font-semibold mb-4 flex items-center">
          <Icon name="info" className="w-6 h-6 mr-2 text-primary-500" />
          Score Breakdown
        </h3>
        <div className="space-y-3">
          <div className="flex justify-between text-sm">
            <span>Found Indicators</span>
            <span>{selectedFlags.length * 150} points</span>
          </div>
          {missedFlags.length > 0 && (
            <div className="flex justify-between text-sm">
              <span>Missed Indicators ({missedFlags.length})</span>
              <span className="text-gray-500">+{missedFlags.length * 25} points</span>
            </div>
          )}
          {selectedFlags.length >= 3 && (
            <div className="flex justify-between text-sm">
              <span>Bonus (3+ indicators found)</span>
              <span className="text-green-500">+50 points</span>
            </div>
          )}
          <div className="border-t border-gray-700 pt-2 mt-2 flex justify-between font-medium">
            <span>Total Score</span>
            <span>{totalScore} points</span>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default SuspiciousSectionFeedback;