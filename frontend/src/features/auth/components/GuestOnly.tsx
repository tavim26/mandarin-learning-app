import { Navigate, Outlet, useLocation } from 'react-router';
import { useSession } from '../model/authStore';
import { readAuthLocationState } from '../model/locationState';

/** Layout route for login/register: a signed-in user is sent back to where they came from. */
export function GuestOnly() {
  const session = useSession();
  const location = useLocation();

  if (session) {
    const { from } = readAuthLocationState(location.state);
    return <Navigate to={from ?? '/'} replace />;
  }
  return <Outlet />;
}