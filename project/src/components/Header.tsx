import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Grid3x3, Info, Mail, User, Building2, CreditCard, HelpCircle, LogOut } from 'lucide-react';
import { mockAuthService } from '../lib/mockAuth';
import { getAppByPath, getAppNavigation } from '../config/apps';
import UserProfileDropdown from './UserProfileDropdown';
import AppSwitcherModal from './AppSwitcherModal';
import { getOrCreateSession, SessionInfo, getScanStatus } from '../lib/sessionManager';

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [appSwitcherOpen, setAppSwitcherOpen] = useState(false);
  const [mobileProfileOpen, setMobileProfileOpen] = useState(false);
  const [isRegistered, setIsRegistered] = useState(localStorage.getItem('toolbox_user_registered') === 'true');
  const [sessionInfo, setSessionInfo] = useState<SessionInfo | null>(null);
  const mobileProfileRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const currentApp = getAppByPath(location.pathname);
  const appNavigation = getAppNavigation(location.pathname);
  const userInitials = mockAuthService.getUserInitials();

  useEffect(() => {
    const loadSession = async () => {
      if (currentApp?.id === 'idpro') {
        const session = await getOrCreateSession();
        setSessionInfo(session);
      } else {
        setSessionInfo(null);
      }
    };

    loadSession();
  }, [currentApp?.id, location.pathname]);

  useEffect(() => {
    const handleRegistrationChange = () => {
      setIsRegistered(localStorage.getItem('toolbox_user_registered') === 'true');
    };

    const handleSessionUpdate = async () => {
      if (currentApp?.id === 'idpro') {
        const session = await getOrCreateSession();
        setSessionInfo(session);
      }
    };

    window.addEventListener('registration-change', handleRegistrationChange);
    window.addEventListener('session-updated', handleSessionUpdate);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'L') {
        e.preventDefault();
        if (isRegistered) {
          localStorage.removeItem('toolbox_user_registered');
        } else {
          localStorage.setItem('toolbox_user_registered', 'true');
        }
        handleRegistrationChange();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('registration-change', handleRegistrationChange);
      window.removeEventListener('session-updated', handleSessionUpdate);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isRegistered, currentApp?.id]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (mobileProfileRef.current && !mobileProfileRef.current.contains(event.target as Node)) {
        setMobileProfileOpen(false);
      }
    };

    if (mobileProfileOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [mobileProfileOpen]);

  const user = mockAuthService.getUser();

  return (
    <>
      <header className="sticky top-0 z-60 bg-white border-b border-gray-200 shadow-sm">
        <div className="border-b border-gray-100">
          <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-4">
                <Link to="/" className="flex items-center space-x-3">
                  <img src="/p3_hvac_logo_blue.png" alt="P3" className="h-8 w-auto" />
                  <span className="text-xl font-bold text-[#0078AE]">P3 Tool Box</span>
                </Link>

                {currentApp && (
                  <>
                    <div className="hidden md:block w-px h-8 bg-gray-300" />
                    <div className="hidden md:flex items-center gap-3">
                      <span className="text-gray-700 font-medium">
                        {currentApp.name}
                      </span>
                      {currentApp.id === 'idpro' && sessionInfo && (
                        <>
                          {sessionInfo.isRegistered ? (
                            sessionInfo.scansRemaining > 0 ? (
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold transition-all duration-300 ${
                                getScanStatus(sessionInfo.scansRemaining) === 'green'
                                  ? 'bg-green-500 text-white'
                                  : getScanStatus(sessionInfo.scansRemaining) === 'yellow'
                                  ? 'bg-yellow-400 text-gray-900'
                                  : 'bg-red-500 text-white'
                              }`}>
                                {sessionInfo.scansRemaining} Free Scan{sessionInfo.scansRemaining === 1 ? '' : 's'} Left
                              </span>
                            ) : (
                              <div className="flex items-center gap-2">
                                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-500 text-white transition-all duration-300">
                                  0 Free Scans Left
                                </span>
                                <Link
                                  to="/login"
                                  className="px-4 py-1.5 bg-[#0078AE] text-white rounded-full text-xs font-semibold hover:bg-[#006494] transition-colors"
                                >
                                  Get Unlimited Scans
                                </Link>
                              </div>
                            )
                          ) : (
                            sessionInfo.scansRemaining > 0 ? (
                              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-500 text-white transition-all duration-300">
                                {sessionInfo.scanCount === 0 ? '10 Free Scans Available' : 'Register to unlock 9 more scans'}
                              </span>
                            ) : (
                              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-yellow-400 text-gray-900 transition-all duration-300">
                                Register to unlock 9 more scans
                              </span>
                            )
                          )}
                        </>
                      )}
                    </div>
                  </>
                )}
              </div>

              <div className="hidden md:flex items-center space-x-4">
                {!isRegistered && (
                  <>
                    <Link to="/about" className="text-gray-700 hover:text-[#0078AE] transition-colors">
                      About
                    </Link>
                    <Link to="/contact" className="text-gray-700 hover:text-[#0078AE] transition-colors">
                      Contact
                    </Link>
                  </>
                )}

                {isRegistered ? (
                  <UserProfileDropdown
                    initials={userInitials}
                    onAuthChange={() => setIsRegistered(localStorage.getItem('toolbox_user_registered') === 'true')}
                  />
                ) : (
                  <Link
                    to="/login"
                    className="px-6 py-2 bg-[#0078AE] text-white rounded-lg hover:bg-[#006494] transition-colors font-medium"
                  >
                    Login
                  </Link>
                )}

                <button
                  onClick={() => setAppSwitcherOpen(true)}
                  className="p-2 text-gray-700 hover:text-[#0078AE] hover:bg-gray-100 rounded-lg transition-colors"
                  title="Switch Application"
                >
                  <Grid3x3 className="w-6 h-6" />
                </button>
              </div>

              {isRegistered ? (
                <div className="md:hidden flex items-center space-x-2">
                  <div className="relative" ref={mobileProfileRef}>
                    <button
                      onClick={() => setMobileProfileOpen(!mobileProfileOpen)}
                      className="w-11 h-11 rounded-full bg-[#0078AE] text-white font-semibold flex items-center justify-center hover:bg-[#006494] transition-colors"
                    >
                      {userInitials}
                    </button>

                    {mobileProfileOpen && (
                      <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-70">
                        <div className="px-4 py-3 border-b border-gray-200">
                          <div className="flex items-center space-x-3">
                            <div className="w-12 h-12 rounded-full bg-[#0078AE] text-white font-semibold flex items-center justify-center text-lg">
                              {userInitials}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-gray-900 truncate">
                                {user?.firstName} {user?.lastName}
                              </p>
                              <p className="text-sm text-gray-500 truncate">{user?.email}</p>
                            </div>
                          </div>
                        </div>

                        <div className="py-1">
                          <button
                            onClick={() => {
                              navigate('/user-profile');
                              setMobileProfileOpen(false);
                            }}
                            className="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-50 flex items-center space-x-2 transition-colors"
                          >
                            <User className="w-4 h-4" />
                            <span>My Profile</span>
                          </button>
                          <button
                            onClick={() => {
                              navigate('/company-profile');
                              setMobileProfileOpen(false);
                            }}
                            className="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-50 flex items-center space-x-2 transition-colors"
                          >
                            <Building2 className="w-4 h-4" />
                            <span>Company Settings</span>
                          </button>
                          <button
                            onClick={() => {
                              navigate('/billing');
                              setMobileProfileOpen(false);
                            }}
                            className="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-50 flex items-center space-x-2 transition-colors"
                          >
                            <CreditCard className="w-4 h-4" />
                            <span>Billing and Subscriptions</span>
                          </button>
                        </div>

                        <div className="border-t border-gray-200 py-1">
                          <button className="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-50 flex items-center space-x-2 transition-colors">
                            <HelpCircle className="w-4 h-4" />
                            <span>Help and Support</span>
                          </button>
                          <button
                            onClick={() => {
                              mockAuthService.logout();
                              setIsRegistered(false);
                              setMobileProfileOpen(false);
                              navigate('/');
                            }}
                            className="w-full px-4 py-2 text-left text-red-600 hover:bg-red-50 flex items-center space-x-2 transition-colors"
                          >
                            <LogOut className="w-4 h-4" />
                            <span>Sign Out</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => setAppSwitcherOpen(true)}
                    className="w-11 h-11 p-2 text-gray-700 hover:text-[#0078AE] hover:bg-gray-100 rounded-lg transition-colors flex items-center justify-center"
                    title="Switch Application"
                  >
                    <Grid3x3 className="w-6 h-6" />
                  </button>
                </div>
              ) : (
                <button
                  className="md:hidden text-gray-700"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                >
                  {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              )}
            </div>
          </nav>
        </div>

        {currentApp && (
          <div className="md:hidden bg-gray-50 border-b border-gray-200">
            <div className="px-4 py-2 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">{currentApp.name}</span>
              {currentApp.id === 'idpro' && sessionInfo && (
                <>
                  {sessionInfo.isRegistered ? (
                    sessionInfo.scansRemaining > 0 ? (
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold transition-all duration-300 ${
                        getScanStatus(sessionInfo.scansRemaining) === 'green'
                          ? 'bg-green-500 text-white'
                          : getScanStatus(sessionInfo.scansRemaining) === 'yellow'
                          ? 'bg-yellow-400 text-gray-900'
                          : 'bg-red-500 text-white'
                      }`}>
                        {sessionInfo.scansRemaining} Left
                      </span>
                    ) : (
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-1 rounded-full text-xs font-semibold bg-red-500 text-white transition-all duration-300">
                          0 Left
                        </span>
                        <Link
                          to="/login"
                          className="px-3 py-1 bg-[#0078AE] text-white rounded-full text-xs font-semibold hover:bg-[#006494] transition-colors"
                        >
                          Get More
                        </Link>
                      </div>
                    )
                  ) : (
                    sessionInfo.scansRemaining > 0 ? (
                      <span className="px-2 py-1 rounded-full text-xs font-semibold bg-green-500 text-white transition-all duration-300">
                        {sessionInfo.scanCount === 0 ? '10 Free' : 'Register for 9 more'}
                      </span>
                    ) : (
                      <span className="px-2 py-1 rounded-full text-xs font-semibold bg-yellow-400 text-gray-900 transition-all duration-300">
                        Register for 9 more
                      </span>
                    )
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {isRegistered && appNavigation && (
          <>
            <div className="hidden md:block bg-white">
              <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center space-x-8 h-12">
                  {appNavigation.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`text-sm font-medium transition-colors ${
                        location.pathname === item.path
                          ? 'text-[#0078AE] border-b-2 border-[#0078AE]'
                          : 'text-gray-600 hover:text-[#0078AE]'
                      }`}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </nav>
            </div>

            <div className="md:hidden bg-white border-b border-gray-200">
              <div className="flex">
                {appNavigation.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex-1 text-center py-3 text-sm font-medium transition-colors ${
                      location.pathname === item.path
                        ? 'text-[#0078AE] border-b-2 border-[#0078AE]'
                        : 'text-gray-600 hover:text-[#0078AE]'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </>
        )}

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200">
            <nav className="px-4 py-4 space-y-3">
              {currentApp && isRegistered && (
                <div className="pb-3 mb-3 border-b border-gray-200">
                  <div className="text-sm font-medium text-gray-500 mb-2">Current App</div>
                  <div className="font-semibold text-gray-900">{currentApp.name}</div>
                </div>
              )}

              {isRegistered && appNavigation && (
                <div className="pb-3 mb-3 border-b border-gray-200">
                  <div className="text-sm font-medium text-gray-500 mb-2">Navigation</div>
                  <div className="space-y-2">
                    {appNavigation.map((item) => (
                      <Link
                        key={item.path}
                        to={item.path}
                        className={`block py-2 ${
                          location.pathname === item.path
                            ? 'text-[#0078AE] font-medium'
                            : 'text-gray-700 hover:text-[#0078AE]'
                        }`}
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {!isRegistered && (
                <>
                  <Link
                    to="/about"
                    className="flex items-center space-x-2 py-2 text-gray-700 hover:text-[#0078AE]"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Info className="w-5 h-5" />
                    <span>About</span>
                  </Link>
                  <Link
                    to="/contact"
                    className="flex items-center space-x-2 py-2 text-gray-700 hover:text-[#0078AE]"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Mail className="w-5 h-5" />
                    <span>Contact</span>
                  </Link>
                </>
              )}

              <button
                onClick={() => {
                  setAppSwitcherOpen(true);
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2 text-left text-gray-700 hover:text-[#0078AE] font-medium flex items-center space-x-2"
              >
                <Grid3x3 className="w-5 h-5" />
                <span>Switch Application</span>
              </button>

              {isRegistered ? (
                <button
                  onClick={() => {
                    mockAuthService.logout();
                    setIsRegistered(false);
                    setMobileMenuOpen(false);
                    navigate('/');
                  }}
                  className="w-full py-2 text-left text-red-600 font-medium"
                >
                  Sign Out
                </button>
              ) : (
                <Link
                  to="/login"
                  className="block w-full text-center px-6 py-2 bg-[#0078AE] text-white rounded-lg hover:bg-[#006494] font-medium"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Login
                </Link>
              )}
            </nav>
          </div>
        )}
      </header>

      <AppSwitcherModal
        isOpen={appSwitcherOpen}
        onClose={() => setAppSwitcherOpen(false)}
        isLoggedIn={isRegistered}
        sessionInfo={sessionInfo}
      />
    </>
  );
}
