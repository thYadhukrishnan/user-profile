import { X, Lock, Star, Zap, Shield, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface LimitReachedModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LimitReachedModal({ isOpen, onClose }: LimitReachedModalProps) {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleUpgrade = () => {
    onClose();
    navigate('/billing');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-8 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="text-center mb-6">
          <div className="w-20 h-20 bg-[#0078AE] bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock className="w-10 h-10 text-[#0078AE]" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            You've Reached Your Limit
          </h2>
          <p className="text-gray-600">
            You've used all 10 free security scans. Upgrade to continue scanning and unlock premium features.
          </p>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-green-50 rounded-xl p-6 mb-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Premium Plan Benefits:</h3>
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <Star className="w-5 h-5 text-[#0078AE] flex-shrink-0 mt-0.5" />
              <span className="text-gray-700">Unlimited equipment scans</span>
            </li>
            <li className="flex items-start gap-3">
              <Zap className="w-5 h-5 text-[#0078AE] flex-shrink-0 mt-0.5" />
              <span className="text-gray-700">Priority AI processing for faster results</span>
            </li>
            <li className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-[#0078AE] flex-shrink-0 mt-0.5" />
              <span className="text-gray-700">PDF report exports for your records</span>
            </li>
            <li className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#0078AE] flex-shrink-0 mt-0.5" />
              <span className="text-gray-700">Access to scan history and saved reports</span>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleUpgrade}
            className="w-full px-6 py-4 bg-[#0078AE] text-white rounded-lg font-semibold text-lg hover:bg-[#006494] transition-colors"
          >
            Upgrade Now
          </button>
          <button
            onClick={onClose}
            className="w-full px-6 py-2 text-gray-600 hover:text-gray-900 font-medium"
          >
            Maybe Later
          </button>
        </div>
      </div>
    </div>
  );
}
