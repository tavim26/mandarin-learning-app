import { Navigate, Outlet } from 'react-router';
import { useSession } from '../model/authStore';
import type { Role } from '../model/types';

interface RequireRoleProps {
  allowed: readonly Role[];
}

/**
 * Layout route: hides pages the current role cannot use.
 * This is UX only. The gateway and the services enforce the real permissions.
 */
export function RequireRole({ allowed }: RequireRoleProps) {
  const session = useSession();

  if (!session || !allowed.includes(session.role)) {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
}