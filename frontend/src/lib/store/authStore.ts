import { create } from 'zustand';
import { authApi, SESSION_STORAGE_KEY } from '../api/auth';
import type { AuthUser, LoginInput, SignupInput } from '../api/types';

interface AuthState {
  user: AuthUser | null;
  initialized: boolean;
  isLoading: boolean;
  initSession: () => Promise<void>;
  login: (input: LoginInput) => Promise<AuthUser>;
  signup: (input: SignupInput) => Promise<AuthUser>;
  loginAsGuestEvaluator: () => Promise<AuthUser>;
  logout: () => Promise<void>;
  clearLocalData: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  initialized: false,
  isLoading: false,

  initSession: async () => {
    const user = await authApi.me();
    set({ user, initialized: true });
  },

  login: async (input) => {
    set({ isLoading: true });
    try {
      const user = await authApi.login(input);
      set({ user, initialized: true, isLoading: false });
      return user;
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  },

  signup: async (input) => {
    set({ isLoading: true });
    try {
      const user = await authApi.signup(input);
      set({ user, initialized: true, isLoading: false });
      return user;
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  },

  loginAsGuestEvaluator: async () => {
    set({ isLoading: true });
    try {
      const guest: AuthUser = {
        id: 'eval_guest',
        name: 'Guest Evaluator',
        email: 'evaluator@vexelcore.demo',
        role: 'evaluator',
      };
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(guest));
      set({ user: guest, initialized: true, isLoading: false });
      return guest;
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  },

  logout: async () => {
    await authApi.logout();
    set({ user: null });
  },

  clearLocalData: async () => {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    localStorage.removeItem('vexelcore_pilot_requests');
    localStorage.removeItem('vexelcore_sandbox_keys');
    localStorage.removeItem('vexelcore_sdk_config');
    localStorage.removeItem('vexelcore_scan_history');
    set({ user: null });
  },
}));
