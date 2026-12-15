import { z } from 'zod';
import type { AuthApi, AuthUser, LoginInput, SignupInput, UserRole } from './types';

export const SESSION_STORAGE_KEY = 'vexelcore_session';

export const loginSchema = z.object({
  email: z.string().email('Enter a valid work email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const signupSchema = z.object({
  name: z.string().min(2, 'Enter your full name'),
  email: z.string().email('Enter a valid work email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['bank_analyst', 'developer', 'evaluator']),
});

function inferRoleFromEmail(email: string): UserRole {
  const lower = email.toLowerCase();
  if (lower.includes('dev') || lower.includes('eng')) return 'developer';
  if (lower.includes('eval') || lower.includes('judge')) return 'evaluator';
  return 'bank_analyst';
}

function inferNameFromEmail(email: string): string {
  const prefix = email.split('@')[0] ?? 'Analyst';
  return prefix
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function persistSession(user: AuthUser): void {
  // Never store passwords or secrets; only non-sensitive session metadata.
  const safeUser: AuthUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
  localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(safeUser));
}

export class MockAuth implements AuthApi {
  async login(input: LoginInput): Promise<AuthUser> {
    const parsed = loginSchema.parse(input);
    const user: AuthUser = {
      id: `usr_${Math.abs(parsed.email.split('').reduce((a, c) => a + c.charCodeAt(0), 0)).toString(36)}`,
      name: inferNameFromEmail(parsed.email),
      email: parsed.email,
      role: inferRoleFromEmail(parsed.email),
    };
    persistSession(user);
    return user;
  }

  async signup(input: SignupInput): Promise<AuthUser> {
    const parsed = signupSchema.parse(input);
    const user: AuthUser = {
      id: `usr_${Date.now().toString(36)}`,
      name: parsed.name,
      email: parsed.email,
      role: parsed.role,
    };
    persistSession(user);
    return user;
  }

  async logout(): Promise<void> {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  }

  async me(): Promise<AuthUser | null> {
    try {
      const raw = localStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<AuthUser>;
      if (!parsed.id || !parsed.email || !parsed.name || !parsed.role) return null;
      return {
        id: parsed.id,
        name: parsed.name,
        email: parsed.email,
        role: parsed.role,
      };
    } catch {
      return null;
    }
  }
}

class LiveAuth implements AuthApi {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
  }

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      credentials: 'include', // Keep tokens in httpOnly cookies, never in localStorage
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
    });
    if (!res.ok) {
      throw new Error(`Auth ${path} failed (${res.status})`);
    }
    return (await res.json()) as T;
  }

  login(input: LoginInput): Promise<AuthUser> {
    return this.request<AuthUser>('/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  signup(input: SignupInput): Promise<AuthUser> {
    return this.request<AuthUser>('/v1/auth/signup', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async logout(): Promise<void> {
    await this.request<void>('/v1/auth/logout', { method: 'POST' });
  }

  async me(): Promise<AuthUser | null> {
    try {
      return await this.request<AuthUser>('/v1/auth/me');
    } catch {
      return null;
    }
  }
}

const apiMode = import.meta.env.VITE_API_MODE === 'live' ? 'live' : 'mock';
const apiUrl = (import.meta.env.VITE_API_URL as string | undefined) ?? '';

export const authApi: AuthApi =
  apiMode === 'live' && apiUrl ? new LiveAuth(apiUrl) : new MockAuth();
