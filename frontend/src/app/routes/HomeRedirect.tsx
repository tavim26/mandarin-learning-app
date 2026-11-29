import { Navigate } from 'react-router';
import { useSession } from '@/features/auth';
import { HOME_PATH_BY_ROLE } from '../layout/navigation';

export function HomeRedirect() {
  const session = useSession();
  return <Navigate to={session ? HOME_PATH_BY_ROLE[session.role] : '/login'} replace />;
}