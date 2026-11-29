import type { LucideIcon } from 'lucide-react';
import { BookOpen, ChartColumn, Layers, LayoutDashboard, MessageCircle, ScanText, User, Users } from 'lucide-react';
import type { Role } from '@/features/auth';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  roles: readonly Role[];
}

export const HOME_PATH_BY_ROLE: Record<Role, string> = {
  STUDENT: '/student/dashboard',
  TEACHER: '/teacher/dashboard',
  ADMIN: '/admin/dashboard',
};

export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Dashboard', to: '/student/dashboard', icon: LayoutDashboard, roles: ['STUDENT'] },
  { label: 'Lessons', to: '/lessons', icon: BookOpen, roles: ['STUDENT'] },
  { label: 'Flashcards', to: '/flashcards', icon: Layers, roles: ['STUDENT'] },
  { label: 'Text analysis', to: '/analysis', icon: ScanText, roles: ['STUDENT'] },
  { label: 'AI tutor', to: '/chat', icon: MessageCircle, roles: ['STUDENT', 'ADMIN'] },

  { label: 'My content', to: '/teacher/dashboard', icon: BookOpen, roles: ['TEACHER'] },
  { label: 'Statistics', to: '/teacher/stats', icon: ChartColumn, roles: ['TEACHER'] },

  { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard, roles: ['ADMIN'] },
  { label: 'Users', to: '/admin/users', icon: Users, roles: ['ADMIN'] },
  { label: 'Statistics', to: '/admin/stats', icon: ChartColumn, roles: ['ADMIN'] },

  { label: 'Profile', to: '/profile', icon: User, roles: ['STUDENT', 'TEACHER', 'ADMIN'] },
];