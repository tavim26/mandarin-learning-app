// src/app/routes/manifest.tsx
import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { BookOpen, ChartColumn, Layers, LayoutDashboard, MessageCircle, ScanText, User, Users } from 'lucide-react';
import type { RouteObject } from 'react-router';
import type { Role } from '@/features/auth';
import { lazyPage } from './lazyPage';

export interface NavMeta {
  label: string;
  icon: LucideIcon;
}

type RouteContent =
  | { element: ReactNode; lazy?: never }
  | { lazy: NonNullable<RouteObject['lazy']>; element?: never };

export type RouteEntry = RouteContent & {
  path: string;
  nav?: NavMeta;
  home?: true;
};

export interface RouteGroup {
  roles: readonly Role[];
  routes: readonly RouteEntry[];
}

export interface NavItem extends NavMeta {
  to: string;
}

const ALL_ROLES: readonly Role[] = ['STUDENT', 'TEACHER', 'ADMIN'];


export const ROUTE_GROUPS: readonly RouteGroup[] = [
  {
    roles: ['STUDENT'],
    routes: [
      {
        path: '/student/dashboard',
        home: true,
        nav: { label: 'Dashboard', icon: LayoutDashboard },
        lazy: lazyPage(
          () => import('@/features/student-dashboard/routes/StudentDashboardPage'),
          (module) => module.StudentDashboardPage,
        ),
      },
      {
        path: '/student/lessons',
        nav: { label: 'Lessons', icon: BookOpen },
        lazy: lazyPage(
          () => import('@/features/lessons/routes/LessonsPage'),
          (module) => module.LessonsPage,
        ),
      },
      {
        path: '/student/lessons/units/:unitId',
        lazy: lazyPage(
          () => import('@/features/lessons/routes/UnitPage'),
          (module) => module.UnitPage,
        ),
      },
      {
        path: '/student/lessons/:lessonId',
        lazy: lazyPage(
          () => import('@/features/lessons/routes/LessonPlayerPage'),
          (module) => module.LessonPlayerPage,
        ),
      },
      {
        path: '/student/flashcards',
        nav: { label: 'Flashcards', icon: Layers },
        lazy: lazyPage(
          () => import('@/features/flashcards/routes/FlashcardsPage'),
          (module) => module.FlashcardsPage,
        ),
      },
      {
        path: '/student/flashcards/:setId',
        lazy: lazyPage(
          () => import('@/features/flashcards/routes/FlashcardSetPage'),
          (module) => module.FlashcardSetPage,
        ),
      },
      {
        path: '/student/flashcards/:setId/review',
        lazy: lazyPage(
          () => import('@/features/flashcards/routes/ReviewSessionPage'),
          (module) => module.ReviewSessionPage,
        ),
      },
      {
        path: '/student/analysis',
        nav: { label: 'Text analysis', icon: ScanText },
        lazy: lazyPage(
          () => import('@/features/analysis/routes/AnalysisPage'),
          (module) => module.AnalysisPage,
        ),
      },
      {
        path: '/student/analysis/:analysisId',
        lazy: lazyPage(
          () => import('@/features/analysis/routes/AnalysisResultPage'),
          (module) => module.AnalysisResultPage,
        ),
      },
    ],
  },
  {
    roles: ['TEACHER'],
    routes: [
      {
        path: '/teacher/dashboard',
        home: true,
        nav: { label: 'My content', icon: BookOpen },
        lazy: lazyPage(
          () => import('@/features/teacher-content/routes/TeacherDashboardPage'),
          (module) => module.TeacherDashboardPage,
        ),
      },
      {
        path: '/teacher/dashboard/units/:unitId',
        lazy: lazyPage(
          () => import('@/features/teacher-content/routes/TeacherUnitPage'),
          (module) => module.TeacherUnitPage,
        ),
      },
      {
        path: '/teacher/dashboard/lessons/:lessonId',
        lazy: lazyPage(
          () => import('@/features/teacher-content/routes/TeacherLessonPage'),
          (module) => module.TeacherLessonPage,
        ),
      },
      {
        path: '/teacher/stats',
        nav: { label: 'Statistics', icon: ChartColumn },
        lazy: lazyPage(
          () => import('@/features/teacher-content/routes/TeacherStatsPage'),
          (module) => module.TeacherStatsPage,
        ),
      },
    ],
  },
  {
    roles: ['ADMIN'],
    routes: [
      {
        path: '/admin/dashboard',
        home: true,
        nav: { label: 'Dashboard', icon: LayoutDashboard },
        lazy: lazyPage(
          () => import('@/features/admin-overview/routes/AdminDashboardPage'),
          (module) => module.AdminDashboardPage,
        ),
      },
      {
        path: '/admin/users',
        nav: { label: 'Users', icon: Users },
        lazy: lazyPage(
          () => import('@/features/admin-users/routes/AdminUsersPage'),
          (module) => module.AdminUsersPage,
        ),
      },
      {
        path: '/admin/stats',
        nav: { label: 'Statistics', icon: ChartColumn },
        lazy: lazyPage(
          () => import('@/features/admin-overview/routes/AdminStatsPage'),
          (module) => module.AdminStatsPage,
        ),
      },
    ],
  },
  {
    roles: ['STUDENT', 'ADMIN'],
    routes: [
      {
        path: '/chat',
        nav: { label: 'AI tutor', icon: MessageCircle },
        lazy: lazyPage(
          () => import('@/features/chat/routes/ChatPage'),
          (module) => module.ChatPage,
        ),
      },
      {
        path: '/chat/:sessionId',
        lazy: lazyPage(
          () => import('@/features/chat/routes/ChatPage'),
          (module) => module.ChatPage,
        ),
      },
    ],
  },
  {
    roles: ALL_ROLES,
    routes: [
      {
        path: '/profile',
        nav: { label: 'Profile', icon: User },
        lazy: lazyPage(
          () => import('@/features/profile/routes/ProfilePage'),
          (module) => module.ProfilePage,
        ),
      },
    ],
  },
];

function routesFor(role: Role): RouteEntry[] {
  return ROUTE_GROUPS.filter((group) => group.roles.includes(role)).flatMap((group) => [...group.routes]);
}

export function getNavItems(role: Role): NavItem[] {
  return routesFor(role).flatMap((route) => (route.nav ? [{ to: route.path, ...route.nav }] : []));
}

export function getHomePath(role: Role): string {
  const home = routesFor(role).find((route) => route.home);
  if (!home) {
    throw new Error(`No home route declared for role ${role}`);
  }
  return home.path;
}

for (const role of ALL_ROLES) {
  const homes = routesFor(role).filter((route) => route.home);
  if (homes.length !== 1) {
    throw new Error(`Role ${role} must have exactly one home route, found ${homes.length}`);
  }
}