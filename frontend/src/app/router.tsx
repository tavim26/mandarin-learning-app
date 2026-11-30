import { createBrowserRouter, type RouteObject } from 'react-router';
import { GuestOnly, RequireAuth, RequireRole } from '@/features/auth';
import { FullPageSpinner } from '@/shared/components/Spinner';
import { AppLayout } from './layout/AppLayout';
import { lazyPage } from './routes/lazyPage';
import { HomeRedirect } from './routes/HomeRedirect';
import { ROUTE_GROUPS, type RouteEntry } from './routes/manifest';
import { NotFoundPage } from './routes/NotFoundPage';
import { RouteErrorPage } from './routes/RouteErrorPage';

function toRouteObject(entry: RouteEntry): RouteObject {
  return entry.lazy ? { path: entry.path, lazy: entry.lazy } : { path: entry.path, element: entry.element };
}

const guardedRoutes: RouteObject[] = ROUTE_GROUPS.map((group) => ({
  element: <RequireRole allowed={group.roles} />,
  children: group.routes.map(toRouteObject),
}));

export const router = createBrowserRouter([
  {
    errorElement: <RouteErrorPage />,
    hydrateFallbackElement: <FullPageSpinner />,
    children: [
      {
        element: <GuestOnly />,
        children: [
          {
            path: 'login',
            lazy: lazyPage(() => import('@/features/auth/routes/LoginPage'), (m) => m.LoginPage),
          },
          {
            path: 'register',
            lazy: lazyPage(() => import('@/features/auth/routes/RegisterPage'), (m) => m.RegisterPage),
          },
        ],
      },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <AppLayout />,
            children: [
              {
                errorElement: <RouteErrorPage />,
                children: [
                  { index: true, element: <HomeRedirect /> },
                  ...guardedRoutes,
                  { path: '*', element: <NotFoundPage /> },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
]);