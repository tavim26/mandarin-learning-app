// Public API of the auth feature. Other modules import from '@/features/auth' only.
export { initAuthSession, useSession, useSignOut } from './model/authStore';
export type { Role, Session } from './model/types';
export { GuestOnly } from './components/GuestOnly';
export { RequireAuth } from './components/RequireAuth';
export { RequireRole } from './components/RequireRole';