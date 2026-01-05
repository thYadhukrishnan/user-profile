import { X } from 'lucide-react';
import DetailedAnalysis from './DetailedAnalysis';
import { ScanResult } from '../lib/mockScanData';

interface HistoryScanDetailModalProps {
  scan: ScanResult;
  onClose: () => void;
}

export default function HistoryScanDetailModal({
  scan,
  onClose,
}: HistoryScanDetailModalProps) {
  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const getConfidenceBadge = (confidence: number) => {
    if (confidence >= 85) {
      return { label: 'High Confidence', color: 'bg-green-100 text-green-800' };
    }
    if (confidence >= 70) {
      return { label: 'Medium Confidence', color: 'bg-yellow-100 text-yellow-800' };
    }
    return { label: 'Low Confidence', color: 'bg-orange-100 text-orange-800' };
  };

  const confidenceBadge = getConfidenceBadge(scan.confidenceLevel);

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-[100] flex items-center justify-center p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between p-4 border-b border-gray-200 bg-white">
          <h2 className="text-xl font-semibold text-gray-900">Scan Details</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 hover:text-gray-900"
            aria-label="Close modal"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        
        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Image */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <img
              src={scan.thumbnailUrl}
              alt={`${scan.brand} ${scan.equipmentType}`}
              className="w-full h-64 object-cover"
            />
          </div>

          {/* Equipment Information */}
          <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              Equipment Information
            </h3>
            <div className="space-y-3">
              <InfoRow label="Brand" value={scan.brand} />
              <InfoRow label="Equipment Type" value={scan.equipmentType} />
              <InfoRow label="Tonnage" value={`${scan.tonnage} Tons`} />
              <InfoRow label="Model Number" value={scan.modelNumber} mono />
              <InfoRow label="Serial Number" value={scan.serialNumber} mono />
              <InfoRow label="Manufacturing Date" value={scan.manufacturingDate} />
            </div>
          </div>

          {/* Scan Information */}
          <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              Scan Information
            </h3>
            <div className="space-y-3">
              <InfoRow
                label="Scan Date"
                value={new Intl.DateTimeFormat('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                }).format(scan.timestamp)}
              />
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Confidence Level</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${confidenceBadge.color}`}
                >
                  {confidenceBadge.label} ({scan.confidenceLevel}%)
                </span>
              </div>

              {scan.userFeedback && (
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Your Feedback</span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      scan.userFeedback === 'positive'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {scan.userFeedback === 'positive'
                      ? 'Accurate'
                      : 'Inaccurate'}
                  </span>
                </div>
              )}
            </div>
          </div>
          

          {/* Detailed Analysis (Premium UI) */} 
          {/* <div className="bg-white border border-gray-200 rounded-xl p-6">
            <DetailedAnalysis
              scan={scan.detailedAnalysis}
              hidePremiumBadge
            />
          </div> */}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Reusable Row ---------------- */

function InfoRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-sm text-gray-600">{label}</span>
      <span
        className={`text-base font-medium text-gray-900 ${
          mono ? 'font-mono' : ''
        }`}
      >
        {value}
      </span>
    </div>
  );
}
