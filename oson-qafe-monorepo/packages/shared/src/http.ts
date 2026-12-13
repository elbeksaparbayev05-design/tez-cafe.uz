import type { AuthResponse, ForgotPasswordResponse, UserRole, AuthUser } from './types.ts';

export const DEFAULT_API_BASE = 'http://localhost:4000';

export function getStoredToken(storageKey: string): string | null {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    // Handle both raw token strings and JSON-serialized strings from useLocalStorage
    if (raw.startsWith('"') && raw.endsWith('"')) {
      return JSON.parse(raw) as string;
    }
    return raw;
  } catch {
    return null;
  }
}

export function setStoredToken(storageKey: string, token: string | null, asJson = false): void {
  try {
    if (token) {
      localStorage.setItem(storageKey, asJson ? JSON.stringify(token) : token);
    } else {
      localStorage.removeItem(storageKey);
    }
  } catch {
    // ignore storage errors
  }
}

export function consumeHashAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash;
  if (!hash.includes('authToken=')) return null;
  const parsed = new URLSearchParams(hash.slice(1)).get('authToken');
  if (parsed) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  return parsed;
}

export async function requestJson<T>(
  baseUrl: string,
  path: string,
  options?: RequestInit,
  token?: string | null,
): Promise<T> {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Server xatosi (${res.status})`);
  }
  return data as T;
}

export function createAuthApi(baseUrl: string, getToken?: () => string | null) {
  const call = <T,>(path: string, options?: RequestInit, overrideToken?: string | null) =>
    requestJson<T>(baseUrl, path, options, overrideToken !== undefined ? overrideToken : getToken?.());

  return {
    adminLogin: (identifier: string, password: string) =>
      call<AuthResponse>('/api/auth/admin/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password }),
      }),
    customerLogin: (identifier: string, password: string) =>
      call<AuthResponse>('/api/auth/customer/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password }),
      }),
    customerRegister: (payload: {
      name: string;
      phone: string;
      email: string;
      password: string;
      confirmPassword: string;
      acceptedTerms: boolean;
      address?: string;
    }) =>
      call<AuthResponse>('/api/auth/customer/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    forgotPassword: (identifier: string, role: UserRole) =>
      call<ForgotPasswordResponse>('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ identifier, role }),
      }),
    resetPassword: (payload: {
      identifier: string;
      code: string;
      newPassword: string;
      confirmPassword: string;
      role: UserRole;
    }) =>
      call<{ ok: boolean; message: string }>('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    getMe: (overrideToken?: string | null) =>
      call<{ user: AuthUser }>('/api/auth/me', undefined, overrideToken),
    logout: (overrideToken?: string | null) =>
      call<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }, overrideToken),
  };
}
