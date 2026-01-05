import { X } from 'lucide-react';
import { ScanFormData, ScanResult } from '../lib/scanHelpers';

interface ScanDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  formData: ScanFormData;
  scanResult: ScanResult;
}

export default function ScanDetailModal({ isOpen, onClose, formData, scanResult }: ScanDetailModalProps) {
  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const getSystemTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      'central-ac': 'Central Air Conditioner',
      'heat-pump': 'Heat Pump',
      'furnace': 'Furnace',
      'mini-split': 'Mini-Split'
    };
    return types[type] || type;
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-[100] flex items-center justify-center p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="sticky top-0 z-20 flex items-center justify-between p-4 border-b border-gray-200 bg-white shadow-sm">
          <h2 className="text-xl font-semibold text-gray-900">Complete Analysis Details</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600 hover:text-gray-900 flex-shrink-0"
            aria-label="Close modal"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="bg-gradient-to-br from-blue-50 to-white border border-[#0078AE] rounded-xl p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Cost Analysis</h3>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="text-center p-4 bg-white rounded-lg shadow-sm border border-gray-200">
                <p className="text-sm text-gray-600 mb-1">Estimated Repair</p>
                <p className="text-3xl font-bold text-[#0078AE]">
                  ${scanResult.repairCost.toLocaleString()}
                </p>
              </div>
              <div className="text-center p-4 bg-white rounded-lg shadow-sm border border-gray-200">
                <p className="text-sm text-gray-600 mb-1">Estimated Replacement</p>
                <p className="text-3xl font-bold text-[#0078AE]">
                  ${scanResult.replacementCost.toLocaleString()}
                </p>
              </div>
            </div>

            <div className={`p-4 rounded-lg ${
              scanResult.recommendation === 'replace'
                ? 'bg-green-50 border border-green-300'
                : 'bg-blue-50 border border-blue-300'
            }`}>
              <p className="text-lg font-bold mb-2">
                Our Recommendation: {scanResult.recommendation === 'replace' ? 'Replace' : 'Repair'}
              </p>
              <p className="text-sm text-gray-700">{scanResult.reasoning}</p>
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Contact Information</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Name</span>
                <span className="text-base font-medium text-gray-900">{formData.name}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Phone</span>
                <span className="text-base font-medium text-gray-900">{formData.phone}</span>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Property Address</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Street</span>
                <span className="text-base font-medium text-gray-900">{formData.street}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">City</span>
                <span className="text-base font-medium text-gray-900">{formData.city}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">State</span>
                <span className="text-base font-medium text-gray-900">{formData.state}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">ZIP Code</span>
                <span className="text-base font-medium text-gray-900">{formData.zip}</span>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
            <h3 className="text-lg font-bold text-gray-900 mb-4">System Details</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Square Footage</span>
                <span className="text-base font-medium text-gray-900">{formData.squareFeet} sq ft</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">System Age</span>
                <span className="text-base font-medium text-gray-900">{formData.systemAge} years</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">System Type</span>
                <span className="text-base font-medium text-gray-900">{getSystemTypeLabel(formData.systemType)}</span>
              </div>
            </div>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-gray-700">
              <strong>Important:</strong> These estimates are based on typical market costs and system characteristics.
              For an accurate quote and professional assessment, please schedule an inspection with a licensed HVAC technician.
            </p>
          </div>
        </div>

        <div className="border-t border-gray-200 p-4 bg-gray-50">
          <button
            onClick={onClose}
            className="w-full px-6 py-3 bg-[#0078AE] text-white rounded-lg font-semibold hover:bg-[#006494] transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
