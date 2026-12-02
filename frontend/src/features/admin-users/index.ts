// src/features/admin-users/index.ts
// Public API of the admin-users feature. Other modules import from '@/features/admin-users' only.
export { useManagedUsers } from './api/queries';
export { RoleBadge, StatusBadge } from './components/UserBadges';
export { adminUserPaths } from './model/paths';
export type { ManagedRole, ManagedUser } from './model/types';