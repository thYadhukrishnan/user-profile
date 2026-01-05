import { useState } from 'react';
import { X, Mail, CheckCircle, Loader2 } from 'lucide-react';
import { ScanFormData, ScanResult } from '../lib/scanHelpers';
import { saveReport } from '../lib/reportService';
import { getOrCreateSession } from '../lib/sessionManager';

interface SaveReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  formData: ScanFormData;
  scanResult: ScanResult;
}

type ModalStep = 'email' | 'success';

export default function SaveReportModal({ isOpen, onClose, formData, scanResult }: SaveReportModalProps) {
  const [step, setStep] = useState<ModalStep>('email');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const session = await getOrCreateSession();
      const result = await saveReport(email, formData, scanResult, session.sessionId);

      if (result.success) {
        setStep('success');
        setTimeout(() => {
          onClose();
          setStep('email');
          setEmail('');
        }, 2500);
      } else {
        setError(result.error || 'Failed to save report. Please try again.');
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 relative">
        {step !== 'success' && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        )}

        {step === 'email' && (
          <>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Save Your Report</h2>
              <p className="text-gray-600">
                Enter your email to save this report and access it later from your dashboard.
              </p>
            </div>

            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0078AE] focus:border-transparent"
                    placeholder="your.email@example.com"
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center px-6 py-3 bg-[#0078AE] text-white rounded-lg font-semibold hover:bg-[#006494] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    Saving report...
                  </>
                ) : (
                  <>
                    <Mail className="w-5 h-5 mr-2" />
                    Save Report
                  </>
                )}
              </button>

              <p className="text-xs text-gray-500 text-center">
                By saving, you agree to receive your report via email.
              </p>
            </form>
          </>
        )}

        {step === 'success' && (
          <div className="text-center py-8">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Report Saved!</h2>
            <p className="text-gray-600">
              Your report has been saved and sent to your email.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
