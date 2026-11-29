import { createBrowserRouter } from 'react-router';
import { GuestOnly, RequireAuth, RequireRole } from '@/features/auth';
import { FullPageSpinner } from '@/shared/components/Spinner';
import { AppLayout } from './layout/AppLayout';
import { HomeRedirect } from './routes/HomeRedirect';
import { NotFoundPage } from './routes/NotFoundPage';
import { PlaceholderPage } from './routes/PlaceholderPage';
import { RouteErrorPage } from './routes/RouteErrorPage';

export const router = createBrowserRouter([
  {
    // Outermost boundary: errors outside the app shell (e.g. on the login page).
    errorElement: <RouteErrorPage />,
    hydrateFallbackElement: <FullPageSpinner />,
    children: [
      {
        element: <GuestOnly />,
        children: [
          {
            path: 'login',
            lazy: async () => ({ Component: (await import('@/features/auth/routes/LoginPage')).LoginPage }),
          },
          {
            path: 'register',
            lazy: async () => ({ Component: (await import('@/features/auth/routes/RegisterPage')).RegisterPage }),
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
                // Inner boundary: a crashing page keeps the sidebar and header visible.
                errorElement: <RouteErrorPage />,
                children: [
                  { index: true, element: <HomeRedirect /> },
                  { path: 'profile', element: <PlaceholderPage title="Profile" /> },
                  {
                    element: <RequireRole allowed={['STUDENT']} />,
                    children: [
                      { path: 'student/dashboard', element: <PlaceholderPage title="Dashboard" /> },
                      { path: 'lessons', element: <PlaceholderPage title="Lessons" /> },
                      { path: 'flashcards', element: <PlaceholderPage title="Flashcards" /> },
                      { path: 'analysis', element: <PlaceholderPage title="Text analysis" /> },
                    ],
                  },
                  {
                    element: <RequireRole allowed={['STUDENT', 'ADMIN']} />,
                    children: [{ path: 'chat', element: <PlaceholderPage title="AI tutor" /> }],
                  },
                  {
                    element: <RequireRole allowed={['TEACHER']} />,
                    children: [
                      { path: 'teacher/dashboard', element: <PlaceholderPage title="My content" /> },
                      { path: 'teacher/stats', element: <PlaceholderPage title="Statistics" /> },
                    ],
                  },
                  {
                    element: <RequireRole allowed={['ADMIN']} />,
                    children: [
                      { path: 'admin/dashboard', element: <PlaceholderPage title="Dashboard" /> },
                      { path: 'admin/users', element: <PlaceholderPage title="Users" /> },
                      { path: 'admin/stats', element: <PlaceholderPage title="Statistics" /> },
                    ],
                  },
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