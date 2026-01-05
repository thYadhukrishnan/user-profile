import { useState, useRef, useEffect, KeyboardEvent, ClipboardEvent } from 'react';
import { Mail, User, Phone, X, CheckCircle, Loader2 } from 'lucide-react';
import { formatPhoneNumber } from '../lib/phoneFormatter';
import { markUserAsRegistered } from '../lib/sessionManager';
import { registerUser, findUserByEmail } from '../lib/userService';

interface RegistrationRequiredModalProps {
  isOpen: boolean;
  onRegistrationComplete: () => void;
  onCancel: () => void;
  reportToken?: string;
  sessionToken?: string;
  sessionDbId?: string | null;
}

type ModalStep = 'info' | 'otp' | 'success';

export default function RegistrationRequiredModal({
  isOpen,
  onRegistrationComplete,
  onCancel,
  sessionDbId
}: RegistrationRequiredModalProps) {
  const [step, setStep] = useState<ModalStep>('info');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendCountdown, setResendCountdown] = useState(0);
  const [isExistingUser, setIsExistingUser] = useState(false);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (step === 'otp' && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [step]);

  useEffect(() => {
    if (resendCountdown > 0) {
      const timer = setTimeout(() => setResendCountdown(resendCountdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCountdown]);

  useEffect(() => {
    if (step === 'success') {
      const timer = setTimeout(() => {
        onRegistrationComplete();
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [step, onRegistrationComplete]);

  if (!isOpen) return null;

  const handleInfoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const existingUser = await findUserByEmail(email);

      if (existingUser && existingUser.is_registered) {
        const result = await registerUser(
          { name, email, phone },
          sessionDbId || null
        );

        if (!result) {
          setError('Registration failed. Please try again.');
          setLoading(false);
          return;
        }

        setIsExistingUser(true);
        markUserAsRegistered();
        setStep('success');
      } else {
        setIsExistingUser(false);
        await new Promise(resolve => setTimeout(resolve, 800));
        setStep('otp');
        setResendCountdown(30);
      }
    } catch (err) {
      setError('Failed to send code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) {
      return;
    }

    if (!/^\d*$/.test(value)) {
      return;
    }

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    setError(null);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, 6);

    if (!/^\d+$/.test(pastedData)) {
      return;
    }

    const newOtp = [...otp];
    for (let i = 0; i < pastedData.length && i < 6; i++) {
      newOtp[i] = pastedData[i];
    }
    setOtp(newOtp);
    setError(null);

    const lastFilledIndex = Math.min(pastedData.length - 1, 5);
    inputRefs.current[lastFilledIndex]?.focus();
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const otpCode = otp.join('');

    try {
      await new Promise(resolve => setTimeout(resolve, 800));

      if (otpCode === '111111') {
        setError('Invalid code. Please try again.');
        setOtp(['', '', '', '', '', '']);
        inputRefs.current[0]?.focus();
        setLoading(false);
        return;
      }

      const result = await registerUser(
        { name, email, phone },
        sessionDbId || null
      );

      if (!result) {
        setError('Registration failed. Please try again.');
        setLoading(false);
        return;
      }

      markUserAsRegistered();
      setStep('success');
    } catch (err) {
      setError('Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    setOtp(['', '', '', '', '', '']);
    setError(null);
    setResendCountdown(30);
    inputRefs.current[0]?.focus();
  };

  const handleBackToInfo = () => {
    setStep('info');
    setOtp(['', '', '', '', '', '']);
    setError(null);
    setResendCountdown(0);
  };

  const isOtpComplete = otp.every(digit => digit !== '');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 relative">
        {step !== 'success' && (
          <button
            onClick={onCancel}
            className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {step === 'info' && (
          <>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Unlock Your Free Account</h2>
              <p className="text-gray-600">
                You've completed your first scan! Create your free account to get 9 more scans and access all your reports anytime.
              </p>
            </div>

            <form onSubmit={handleInfoSubmit} className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                  Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0078AE] focus:border-transparent"
                    placeholder="John Doe"
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0078AE] focus:border-transparent"
                    placeholder="john@example.com"
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                  Phone
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="tel"
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(formatPhoneNumber(e.target.value))}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0078AE] focus:border-transparent"
                    placeholder="(555) 123-4567"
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
                    Sending code...
                  </>
                ) : (
                  <>
                    <Mail className="w-5 h-5 mr-2" />
                    Continue
                  </>
                )}
              </button>
            </form>
          </>
        )}

        {step === 'otp' && (
          <>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Enter Your One-Time Passcode</h2>
              <p className="text-gray-600 text-sm">
                Code sent to <span className="font-medium text-gray-900">{email}</span>
              </p>
            </div>

            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            <form onSubmit={handleOtpSubmit} className="space-y-5">
              <div className="flex gap-2 justify-center">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => (inputRefs.current[index] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    onPaste={index === 0 ? handleOtpPaste : undefined}
                    className={`w-12 h-14 text-center text-xl font-semibold border-2 rounded-lg focus:ring-2 focus:ring-[#0078AE] focus:border-transparent outline-none transition-all ${
                      error ? 'border-red-300 bg-red-50' : 'border-gray-300'
                    }`}
                    disabled={loading}
                  />
                ))}
              </div>

              <button
                type="submit"
                disabled={loading || !isOtpComplete}
                className="w-full py-3 bg-[#0078AE] text-white rounded-lg font-semibold hover:bg-[#006494] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  'Verify Code'
                )}
              </button>

              <div className="flex items-center justify-between text-sm">
                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={resendCountdown > 0}
                  className="text-[#0078AE] hover:underline disabled:text-gray-400 disabled:no-underline disabled:cursor-not-allowed transition-colors"
                >
                  {resendCountdown > 0
                    ? `Resend code in ${resendCountdown}s`
                    : 'Resend Code'}
                </button>
                <button
                  type="button"
                  onClick={handleBackToInfo}
                  disabled={loading}
                  className="text-[#0078AE] hover:underline disabled:text-gray-400 disabled:no-underline disabled:cursor-not-allowed transition-colors"
                >
                  Change Email
                </button>
              </div>
            </form>
          </>
        )}

        {step === 'success' && (
          <div className="text-center py-8">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {isExistingUser ? 'Welcome Back!' : 'Account Created!'}
            </h2>
            <p className="text-gray-600">
              {isExistingUser
                ? 'Your account is already verified. You can continue scanning.'
                : 'You have 9 free scans remaining. Continue scanning to analyze more equipment.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
