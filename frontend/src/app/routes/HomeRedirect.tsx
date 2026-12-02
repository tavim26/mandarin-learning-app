import { Navigate } from 'react-router';
import { useSession } from '@/features/auth';
import { getHomePath } from './manifest';

export function HomeRedirect() {
  const session = useSession();
  return <Navigate to={session ? getHomePath(session.role) : '/login'} replace />;
}