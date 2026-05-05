'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  LayoutDashboard,
  AlertCircle,
  Briefcase,
  MessageSquare,
  Users,
  LogOut,
  Home,
  Clock,
} from 'lucide-react';
import { useAuth } from '@/lib/contexts/auth-context';
import { useRouter } from 'next/navigation';

export function ModeratorSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { logout, user } = useAuth();

  const moderatorLinks = [
    { label: 'Dashboard', href: '/moderator', icon: Home },
    { label: 'Reports', href: '/moderator/reports', icon: AlertCircle },
    { label: 'Jobs', href: '/moderator/jobs', icon: Briefcase },
    { label: 'Proposals', href: '/moderator/proposals', icon: MessageSquare },
    { label: 'Users', href: '/moderator/users', icon: Users },
    { label: 'Logs', href: '/moderator/logs', icon: Clock },
  ];

  const isActive = (href: string) => {
    if (href === '/moderator') {
      return pathname === '/moderator' || pathname === '/moderator/';
    }
    return pathname.startsWith(href);
  };

  const handleLogout = async () => {
    await logout();
    router.push('/sign-in');
  };

  return (
    <aside className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col h-screen">
      {/* Logo */}
      <div className="p-6 border-b border-sidebar-border">
        <Link href="/moderator" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-lg font-bold text-primary-foreground">M</span>
          </div>
          <div>
            <p className="font-bold text-sidebar-foreground">Moderator</p>
            <p className="text-xs text-sidebar-foreground/60">Panel</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-2 overflow-y-auto">
        {moderatorLinks.map(link => {
          const Icon = link.icon;
          const active = isActive(link.href);
          return (
            <Link key={link.href} href={link.href}>
              <Button
                variant={active ? 'default' : 'ghost'}
                className={`w-full justify-start gap-3 ${
                  active
                    ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent'
                }`}
              >
                <Icon className="w-5 h-5" />
                {link.label}
              </Button>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-sidebar-border space-y-3">
        <div className="bg-sidebar-primary/10 rounded-lg p-3 border border-sidebar-border">
          <p className="text-xs text-sidebar-foreground/70 mb-1">Moderator</p>
          <p className="font-bold text-sidebar-foreground text-sm">{user?.name}</p>
        </div>

        <Button
          variant="ghost"
          className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent"
          onClick={handleLogout}
        >
          <LogOut className="w-5 h-5 mr-3" />
          Sign Out
        </Button>
      </div>
    </aside>
  );
}
