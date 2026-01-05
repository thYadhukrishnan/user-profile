export interface MockUser {
  email: string;
  firstName: string;
  lastName: string;
}

const STORAGE_KEY = 'p3_mock_auth';
const REGISTERED_KEY = 'toolbox_user_registered';

export const mockAuthService = {
  isAuthenticated(): boolean {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === 'true';
  },

  getUser(): MockUser | null {
    const userStr = localStorage.getItem(`${STORAGE_KEY}_user`);
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  },

  login(email: string): void {
    const firstName = 'John';
    const lastName = 'Smith';

    const user: MockUser = { email, firstName, lastName };
    localStorage.setItem(STORAGE_KEY, 'true');
    localStorage.setItem(`${STORAGE_KEY}_user`, JSON.stringify(user));
    localStorage.setItem(REGISTERED_KEY, 'true');
    window.dispatchEvent(new Event('auth-change'));
    window.dispatchEvent(new Event('registration-change'));
  },

  logout(): void {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(`${STORAGE_KEY}_user`);
    localStorage.removeItem(REGISTERED_KEY);
    localStorage.removeItem('toolbox_anonymous_session_token');
    localStorage.removeItem('toolbox_user_id');
    window.dispatchEvent(new Event('auth-change'));
    window.dispatchEvent(new Event('registration-change'));
  },

  getUserInitials(): string {
    const user = this.getUser();
    if (!user) return 'U';
    return `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
  }
};
