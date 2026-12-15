import { beforeEach, describe, expect, it } from 'vitest';
import { SESSION_STORAGE_KEY } from '../lib/api/auth';
import { useAuthStore } from '../lib/store/authStore';

describe('useAuthStore', () => {
  beforeEach(() => {
    localStorage.clear();
    useAuthStore.setState({ user: null, initialized: false, isLoading: false });
  });

  it('logs in and persists only non-sensitive user metadata (never password)', async () => {
    const user = await useAuthStore.getState().login({
      email: 'analyst@bank.com',
      password: 'superSecretPassword123',
    });

    expect(user.email).toBe('analyst@bank.com');
    expect(user.role).toBe('bank_analyst');

    const storedRaw = localStorage.getItem(SESSION_STORAGE_KEY);
    expect(storedRaw).not.toBeNull();
    expect(storedRaw).not.toContain('superSecretPassword123');
    expect(storedRaw).not.toContain('password');
  });

  it('signs in as guest evaluator in one click and clears on logout', async () => {
    const guest = await useAuthStore.getState().loginAsGuestEvaluator();
    expect(guest.role).toBe('evaluator');
    expect(useAuthStore.getState().user?.role).toBe('evaluator');

    await useAuthStore.getState().logout();
    expect(useAuthStore.getState().user).toBeNull();
    expect(localStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
  });
});
