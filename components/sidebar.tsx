'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/lib/contexts/auth-context';
import { useWallet } from '@/lib/contexts/wallet-context';
import { Button } from '@/components/ui/button';
import {
  Briefcase,
  Home,
  Settings,
  LogOut,
  Wallet,
  FileText,
  Users,
  BarChart3,
  Menu,
  X,
  Heart,
  Shield,
  MessageSquare,
  Moon,
  Sun,
} from 'lucide-react';
import { useState } from 'react';

export function Sidebar() {
  const { user, logout } = useAuth();
  const { getAvailableBalance, getLockedBalance } = useWallet();
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  const toggleTheme = () => {
    setIsDark(!isDark);
    if (isDark) {
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/sign-in');
  };

  const freelancerLinks = [
    { label: 'Dashboard', href: '/dashboard', icon: Home },
    { label: 'Browse Jobs', href: '/jobs', icon: Briefcase },
    { label: 'My Proposals', href: '/proposals', icon: FileText },
    { label: 'Saved Jobs', href: '/saved-jobs', icon: Heart },
    { label: 'Messages', href: '/messages', icon: MessageSquare },
    { label: 'Wallet', href: '/wallet', icon: Wallet },
    { label: 'Profile', href: '/profile', icon: Users },
  ];

  const jobPosterLinks = [
    { label: 'Dashboard', href: '/dashboard', icon: Home },
    { label: 'Post Job', href: '/post-job', icon: FileText },
    { label: 'My Jobs', href: '/my-jobs', icon: Briefcase },
    { label: 'Proposals', href: '/proposals', icon: FileText },
    { label: 'Messages', href: '/messages', icon: MessageSquare },
    { label: 'Wallet', href: '/wallet', icon: Wallet },
    { label: 'Profile', href: '/profile', icon: Users },
  ];

  const adminLinks = [
    { label: 'Admin Dashboard', href: '/admin', icon: Shield },
    { label: 'Users', href: '/admin/users', icon: Users },
    { label: 'Jobs', href: '/admin/jobs', icon: Briefcase },
    { label: 'Proposals', href: '/admin/proposals', icon: FileText },
    { label: 'Reports', href: '/admin/reports', icon: BarChart3 },
    { label: 'Wallet', href: '/admin/wallet', icon: Wallet },
    { label: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
    { label: 'Settings', href: '/admin/settings', icon: Settings },
  ];

  const links = user?.role === 'freelancer' 
    ? freelancerLinks 
    : user?.role === 'job-poster'
    ? jobPosterLinks
    : adminLinks;

  const isActive = (href: string) => pathname === href;

  const sidebarContent = (
    <>
      <div className="p-6 border-b border-sidebar-border">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-sidebar-primary">
            <span className="font-bold text-sidebar-primary-foreground text-lg">SB</span>
          </div>
          <div className="flex-1">
            <h1 className="font-bold text-sidebar-foreground">Skill Bridge</h1>
            <p className="text-xs text-sidebar-foreground/60 capitalize">{user?.role.replace('-', ' ')}</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {links.map((link) => {
          const Icon = link.icon;
          const active = isActive(link.href);
          
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setIsOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                active
                  ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{link.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border space-y-3">
        {/* Wallet Balance */}
        {user && user.role !== 'admin' && (
          <div className="bg-sidebar-primary/10 rounded-lg p-3 border border-sidebar-border">
            <p className="text-xs text-sidebar-foreground/70 mb-2">Coin Balance</p>
            <div className="space-y-1">
              <p className="font-bold text-sidebar-foreground text-sm">{getAvailableBalance()} coins</p>
              {getLockedBalance() > 0 && (
                <p className="text-xs text-sidebar-foreground/60">{getLockedBalance()} locked</p>
              )}
            </div>
          </div>
        )}

        <Button
          variant="ghost"
          className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          onClick={toggleTheme}
        >
          {isDark ? (
            <>
              <Sun className="w-5 h-5 mr-3" />
              Light Mode
            </>
          ) : (
            <>
              <Moon className="w-5 h-5 mr-3" />
              Dark Mode
            </>
          )}
        </Button>

        <Button
          variant="ghost"
          className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          onClick={handleLogout}
        >
          <LogOut className="w-5 h-5 mr-3" />
          Sign Out
        </Button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile Toggle */}
      <div className="fixed top-4 left-4 z-50 lg:hidden">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 rounded-lg bg-sidebar text-sidebar-foreground border border-sidebar-border hover:bg-sidebar-accent"
        >
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col fixed left-0 top-0 w-64 h-screen bg-sidebar border-r border-sidebar-border">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar */}
      {isOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setIsOpen(false)} />
          <aside className="absolute left-0 top-0 w-64 h-screen bg-sidebar border-r border-sidebar-border flex flex-col">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
