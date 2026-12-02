import { z } from 'zod';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { connectAuth } from '@/shared/api/client';
import { queryClient } from '@/shared/api/queryClient';
import type { AuthResponse, Session } from './types';

export type SignOutNotice = 'password-changed';

interface AuthState {
  session: Session | null;
  notice: SignOutNotice | null;
  signIn: (response: AuthResponse) => void;
  signOut: () => void;
  signOutWithNotice: (notice: SignOutNotice) => void;
  updateFullName: (fullName: string) => void;
}

const STORAGE_KEY = 'mandarin-auth';
const STORAGE_VERSION = 2;
const DEFAULT_SESSION_MS = 24 * 60 * 60 * 1000;
const MAX_TIMER_DELAY_MS = 2_147_483_647;

/** localStorage is outside our control: validate everything read from it. */
const sessionSchema: z.ZodType<Session> = z.object({
  token: z.string().min(1),
  userId: z.number().int().positive(),
  role: z.enum(['STUDENT', 'TEACHER', 'ADMIN']),
  fullName: z.string(),
  expiresAt: z.number(),
});

const persistedStateSchema = z.object({ session: sessionSchema.nullable() });

function parsePersistedSession(value: unknown): Session | null {
  const parsed = persistedStateSchema.safeParse(value);
  if (!parsed.success || !parsed.data.session) {
    return null;
  }
  return parsed.data.session.expiresAt > Date.now() ? parsed.data.session : null;
}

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
      notice: null,
      signIn: (response) => set({ session: toSession(response), notice: null }),
      signOut: () => set({ session: null, notice: null }),
      signOutWithNotice: (notice) => set({ session: null, notice }),
      updateFullName: (fullName) =>
        set((state) => (state.session ? { session: { ...state.session, fullName } } : state)),
    }),
    {
      name: STORAGE_KEY,
      version: STORAGE_VERSION,
      partialize: (state) => ({ session: state.session }),
      // Any older stored shape forces a fresh sign-in instead of crashing the app.
      migrate: () => ({ session: null }),
      // Runs on startup and on every cross-tab rehydrate; never trust the stored value.
      merge: (persisted, current) => ({ ...current, session: parsePersistedSession(persisted) }),
    },
  ),
);

// Selector hooks: components subscribe only to the slice they read.
export const useSession = () => useAuthStore((state) => state.session);
export const useSignOut = () => useAuthStore((state) => state.signOut);
export const useAuthNotice = () => useAuthStore((state) => state.notice);
export const useSignOutWithNotice = () => useAuthStore((state) => state.signOutWithNotice);
export const useUpdateSessionName = () => useAuthStore((state) => state.updateFullName);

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
    onUnauthorized: () => {
      if (useAuthStore.getState().session) {
        useAuthStore.getState().signOut();
      }
    },
  });

  useAuthStore.subscribe((state, previous) => {
    if (state.session === previous.session) {
      return;
    }
    scheduleExpiry(state.session);

    // A different user (or nobody) now owns this tab: drop every cached response.
    if (previous.session !== null && state.session?.userId !== previous.session.userId) {
      void queryClient.cancelQueries();
      queryClient.clear();
    }
  });

  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      void useAuthStore.persist.rehydrate();
    }
  });

  scheduleExpiry(useAuthStore.getState().session);
}