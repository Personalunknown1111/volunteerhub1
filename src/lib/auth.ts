import { Database, User } from './db';

const AUTH_USER_KEY = 'vims_auth_user';

export class Auth {
  static getSessionUser(): User | null {
    if (typeof window === 'undefined') return null;
    
    // Clear session state on initial application load in a new browser/tab session
    if (!sessionStorage.getItem('vims_session_started')) {
      localStorage.removeItem(AUTH_USER_KEY);
      sessionStorage.setItem('vims_session_started', 'true');
      return null;
    }

    const val = localStorage.getItem(AUTH_USER_KEY);
    return val ? JSON.parse(val) : null;
  }

  static setSessionUser(user: User | null): void {
    if (typeof window === 'undefined') return;
    if (user) {
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(AUTH_USER_KEY);
    }
  }

  static logout(): void {
    this.setSessionUser(null);
  }
}
