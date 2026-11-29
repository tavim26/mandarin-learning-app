import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { connectAuth } from '@/shared/api/client';
import { queryClient } from '@/shared/api/queryClient';
import type { AuthResponse, Session } from './types';

interface AuthState {
  session: Session | null;
  signIn: (response: AuthResponse) => void;
  signOut: () => void;
}

const DEFAULT_SESSION_MS = 24 * 60 * 60 * 1000;
const MAX_TIMER_DELAY_MS = 2_147_483_647;


function readTokenExpiry(token: string): number | null {
  const payload = token.split('.')[1];
  if (!payload) {
    return null;
  }
  try {
    const claims: unknown = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    if (typeof claims === 'object' && claims !== null && 'exp' in claims && typeof claims.exp === 'number') {
      return claims.exp * 1000;
    }
    return null;
  } catch {
    return null;
  }
}

function toSession(response: AuthResponse): Session {
  return {
    token: response.token,
    userId: response.userId,
    role: response.role,
    fullName: response.fullName,
    expiresAt: readTokenExpiry(response.token) ?? Date.now() + DEFAULT_SESSION_MS,
  };
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      session: null,
      signIn: (response) => set({ session: toSession(response) }),
      signOut: () => set({ session: null }),
    }),
    {
      name: 'mandarin-auth',
      version: 1,
      partialize: (state) => ({ session: state.session }),
    },
  ),
);

// Selector hooks: components subscribe only to the slice they read,
// so they re-render only when that slice changes.
export const useSession = () => useAuthStore((state) => state.session);
export const useSignOut = () => useAuthStore((state) => state.signOut);

let expiryTimer: ReturnType<typeof setTimeout> | undefined;

function scheduleExpiry(session: Session | null): void {
  clearTimeout(expiryTimer);
  if (!session) {
    return;
  }
  const remaining = session.expiresAt - Date.now();
  if (remaining <= 0) {
    useAuthStore.getState().signOut();
    return;
  }

  expiryTimer = setTimeout(
    () => scheduleExpiry(useAuthStore.getState().session),
    Math.min(remaining, MAX_TIMER_DELAY_MS),
  );
}

let initialized = false;


export function initAuthSession(): void {
  if (initialized) {
    return;
  }
  initialized = true;

  connectAuth({
    getToken: () => useAuthStore.getState().session?.token ?? null,
    onUnauthorized: () => useAuthStore.getState().signOut(),
  });

  useAuthStore.subscribe((state, previous) => {
    if (state.session === previous.session) {
      return;
    }
    scheduleExpiry(state.session);


    if (previous.session !== null && state.session?.userId !== previous.session.userId) {
      queryClient.clear();
    }
  });


  scheduleExpiry(useAuthStore.getState().session);
}