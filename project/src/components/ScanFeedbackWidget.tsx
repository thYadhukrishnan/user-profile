import { useState } from 'react';
import { ThumbsUp, ThumbsDown, Check } from 'lucide-react';
import { updateFeedbackPositive, updateFeedbackNegative } from '../lib/feedbackService';

type FeedbackType = 'up' | 'down' | null;

interface ScanFeedbackWidgetProps {
  eventId: number;
}

export default function ScanFeedbackWidget({ eventId }: ScanFeedbackWidgetProps) {
  const [feedbackType, setFeedbackType] = useState<FeedbackType>(null);
  const [showDetailInput, setShowDetailInput] = useState(false);
  const [detailText, setDetailText] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const maxChars = 500;

  const handleThumbsUp = async () => {
    if (feedbackType === 'up') return;

    setFeedbackType('up');
    setShowDetailInput(false);
    setSubmitted(true);

    const success = await updateFeedbackPositive(eventId);
    if (success) {
      console.log('Positive feedback saved to database');
    } else {
      console.error('Failed to save positive feedback');
    }

    setTimeout(() => {
      setSubmitted(false);
    }, 3000);
  };

  const handleThumbsDown = () => {
    if (feedbackType === 'down') return;

    setFeedbackType('down');
    setShowDetailInput(true);
    setSubmitted(false);
  };

  const handleSubmitDetail = async () => {
    const success = await updateFeedbackNegative(eventId, detailText);
    if (success) {
      console.log('Negative feedback with details saved to database');
    } else {
      console.error('Failed to save negative feedback');
    }

    setSubmitted(true);
    setShowDetailInput(false);

    setTimeout(() => {
      setSubmitted(false);
    }, 3000);
  };

  const handleSkip = async () => {
    const success = await updateFeedbackNegative(eventId);
    if (success) {
      console.log('Negative feedback saved to database (no details)');
    } else {
      console.error('Failed to save negative feedback');
    }

    setSubmitted(true);
    setShowDetailInput(false);

    setTimeout(() => {
      setSubmitted(false);
    }, 3000);
  };

  return (
    <div className="mt-6 pt-6 border-t border-gray-200">
      <div className="bg-gradient-to-br from-blue-50 to-white rounded-lg p-5 border border-gray-200">
        <h4 className="text-lg font-semibold text-gray-900 mb-3 text-center">
          Was this scan accurate?
        </h4>

        <div className="flex items-center justify-center gap-4 mb-4">
          <button
            onClick={handleThumbsUp}
            disabled={submitted}
            className={`group relative flex items-center justify-center w-16 h-16 rounded-full transition-all duration-300 ${
              feedbackType === 'up'
                ? 'bg-[#A4D65E] text-gray-900 scale-110 shadow-lg'
                : 'bg-white border-2 border-gray-300 text-gray-600 hover:border-[#A4D65E] hover:bg-green-50 hover:scale-105'
            } ${submitted ? 'cursor-not-allowed' : 'cursor-pointer'}`}
          >
            <ThumbsUp
              className={`w-7 h-7 transition-all duration-300 ${
                feedbackType === 'up' ? 'fill-current' : ''
              }`}
            />
          </button>

          <button
            onClick={handleThumbsDown}
            disabled={submitted}
            className={`group relative flex items-center justify-center w-16 h-16 rounded-full transition-all duration-300 ${
              feedbackType === 'down'
                ? 'bg-[#E31E24] text-white scale-110 shadow-lg'
                : 'bg-white border-2 border-gray-300 text-gray-600 hover:border-[#E31E24] hover:bg-red-50 hover:scale-105'
            } ${submitted ? 'cursor-not-allowed' : 'cursor-pointer'}`}
          >
            <ThumbsDown
              className={`w-7 h-7 transition-all duration-300 ${
                feedbackType === 'down' ? 'fill-current' : ''
              }`}
            />
          </button>
        </div>

        {submitted && (
          <div className="flex items-center justify-center gap-2 text-[#A4D65E] font-medium animate-fade-in">
            <Check className="w-5 h-5" />
            <span>Thanks! This helps us improve.</span>
          </div>
        )}

        {showDetailInput && !submitted && (
          <div className="mt-4 animate-slide-in">
            <p className="text-sm text-gray-700 mb-3">
              What was wrong? This helps us improve the accuracy.
            </p>
            <textarea
              value={detailText}
              onChange={(e) => setDetailText(e.target.value.slice(0, maxChars))}
              placeholder="e.g., incorrect model number, wrong tonnage, manufacture date off..."
              className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-[#E31E24] focus:outline-none resize-none text-sm"
              rows={4}
              maxLength={maxChars}
            />
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs text-gray-500">
                {detailText.length}/{maxChars} characters
              </span>
              <div className="flex gap-2">
                <button
                  onClick={handleSkip}
                  className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 font-medium transition-colors"
                >
                  Skip
                </button>
                <button
                  onClick={handleSubmitDetail}
                  className="px-4 py-2 text-sm bg-[#E31E24] text-white rounded-lg font-semibold hover:bg-[#C51A1F] transition-colors"
                >
                  Submit Feedback
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(-5px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slide-in {
          from {
            opacity: 0;
            transform: translateY(-10px);
            max-height: 0;
          }
          to {
            opacity: 1;
            transform: translateY(0);
            max-height: 300px;
          }
        }

        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }

        .animate-slide-in {
          animation: slide-in 0.4s ease-out;
        }
      `}</style>
    </div>
  );
}
