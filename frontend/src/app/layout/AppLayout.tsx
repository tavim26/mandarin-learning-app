import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { NavLink, Outlet } from 'react-router';
import { useSession } from '@/features/auth';
import { BrandMark } from '@/shared/components/BrandMark';
import { cn } from '@/shared/lib/utils';
import { Button } from '@/shared/ui/button';
import { NAV_ITEMS } from './navigation';
import { UserMenu } from './UserMenu';

/**
 * The app shell. It is a layout route, so it mounts once and stays mounted while
 * the user navigates; only the <Outlet /> content changes.
 */
export function AppLayout() {
  const session = useSession();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const closeSidebar = () => setIsSidebarOpen(false);

  if (!session) {
    return null;
  }

  const items = NAV_ITEMS.filter((item) => item.roles.includes(session.role));

  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      {isSidebarOpen && (
        <div aria-hidden className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden" onClick={closeSidebar} />
      )}

      <aside
        id="app-sidebar"
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-card transition-transform duration-300 md:static md:translate-x-0',
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-14 items-center justify-between border-b border-border px-4">
          <NavLink to="/" onClick={closeSidebar} className="text-xl transition-opacity hover:opacity-80">
            <BrandMark />
          </NavLink>
          <Button variant="ghost" size="icon" className="md:hidden" onClick={closeSidebar} aria-label="Close navigation">
            <X />
          </Button>
        </div>

        <nav aria-label="Main" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={closeSidebar}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )
              }
            >
              <item.icon className="size-4 shrink-0" aria-hidden />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-card px-4">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setIsSidebarOpen(true)}
            aria-label="Open navigation"
            aria-controls="app-sidebar"
            aria-expanded={isSidebarOpen}
          >
            <Menu />
          </Button>
          <div className="ml-auto">
            <UserMenu session={session} />
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-7xl px-4 py-6 md:px-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}