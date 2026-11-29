import { Navigate, Outlet, useLocation } from 'react-router';
import { useSession } from '../model/authStore';
import type { AuthLocationState } from '../model/locationState';

/** Layout route: renders its children only for a signed-in user. */
export function RequireAuth() {
  const session = useSession();
  const location = useLocation();

  if (!session) {
    const state: AuthLocationState = { from: location };
    return <Navigate to="/login" replace state={state} />;
  }
  return <Outlet />;
}