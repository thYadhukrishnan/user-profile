import { useNavigate, useLocation, Link } from 'react-router-dom';
import { X, Check } from 'lucide-react';
import { apps, getAppByPath } from '../config/apps';
import { SessionInfo, getScanStatus } from '../lib/sessionManager';

interface AppSwitcherModalProps {
  isOpen: boolean;
  onClose: () => void;
  isLoggedIn: boolean;
  sessionInfo: SessionInfo | null;
}

export default function AppSwitcherModal({ isOpen, onClose, isLoggedIn, sessionInfo }: AppSwitcherModalProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const currentApp = getAppByPath(location.pathname);

  if (!isOpen) return null;

  const handleAppClick = (path: string) => {
    navigate(path);
    onClose();
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'pro':
        return 'bg-purple-100 text-purple-800';
      case 'coming-soon':
        return 'bg-gray-100 text-gray-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 overflow-y-auto">
      <div
        className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
        onClick={onClose}
      />

      <div className="relative w-full max-w-2xl my-8 bg-white rounded-lg shadow-xl max-h-[calc(100vh-4rem)] flex flex-col">
        <div className="px-6 pt-6 pb-4 flex-shrink-0">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Switch Application</h2>
              <p className="text-sm text-gray-600 mt-1">Choose from available P3 Tool Box applications</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-500 transition-colors flex-shrink-0"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="px-6 pb-6 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {apps.map((app) => (
              <button
                key={app.id}
                onClick={() => handleAppClick(app.path)}
                className="relative p-4 border-2 border-gray-200 rounded-lg hover:border-[#0078AE] hover:shadow-md transition-all text-left group"
                disabled={!isLoggedIn && app.status !== 'active'}
              >
                {currentApp?.id === app.id && (
                  <div className="absolute top-3 right-3">
                    <div className="w-6 h-6 bg-[#0078AE] rounded-full flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  </div>
                )}

                <div className="flex items-start space-x-3">
                  <div className="w-12 h-12 bg-[#0078AE] rounded-lg flex items-center justify-center text-white flex-shrink-0 group-hover:bg-[#006494] transition-colors">
                    {app.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 mb-1">{app.name}</h3>
                    <p className="text-sm text-gray-600 line-clamp-2">{app.description}</p>
                    {app.id === 'idpro' && sessionInfo ? (
                      <div className="mt-2">
                        {sessionInfo.isRegistered ? (
                          sessionInfo.scansRemaining > 0 ? (
                            <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold transition-all duration-300 ${
                              getScanStatus(sessionInfo.scansRemaining) === 'green'
                                ? 'bg-green-500 text-white'
                                : getScanStatus(sessionInfo.scansRemaining) === 'yellow'
                                ? 'bg-yellow-400 text-gray-900'
                                : 'bg-red-500 text-white'
                            }`}>
                              {sessionInfo.scansRemaining} Free Scan{sessionInfo.scansRemaining === 1 ? '' : 's'} Left
                            </span>
                          ) : (
                            <div className="flex flex-wrap gap-2">
                              <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-red-500 text-white transition-all duration-300">
                                0 Free Scans Left
                              </span>
                              <Link
                                to="/login"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onClose();
                                }}
                                className="inline-block px-4 py-1.5 bg-[#0078AE] text-white rounded-full text-xs font-semibold hover:bg-[#006494] transition-colors"
                              >
                                Get Unlimited Scans
                              </Link>
                            </div>
                          )
                        ) : (
                          sessionInfo.scansRemaining > 0 ? (
                            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-green-500 text-white transition-all duration-300">
                              {sessionInfo.scanCount === 0 ? '10 Free Scans Available' : 'Register to unlock 9 more scans'}
                            </span>
                          ) : (
                            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-yellow-400 text-gray-900 transition-all duration-300">
                              Register to unlock 9 more scans
                            </span>
                          )
                        )}
                      </div>
                    ) : app.statusLabel ? (
                      <div className="mt-2">
                        <span className={`inline-block px-2 py-1 text-xs font-medium rounded ${getStatusBadgeColor(app.status)}`}>
                          {app.statusLabel}
                        </span>
                      </div>
                    ) : null}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
