'use client';

import { useAuth } from '@/lib/contexts/auth-context';
import { Sidebar } from '@/components/sidebar';
import { Header } from '@/components/header';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { defaultPlatformSettings, mergePlatformSettings, PLATFORM_SETTINGS_STORAGE_KEY } from '@/lib/platform-settings';
import { Button } from '@/components/ui/button';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const router = useRouter();
  const [isMaintenanceMode, setIsMaintenanceMode] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(PLATFORM_SETTINGS_STORAGE_KEY);
    if (!stored) {
      setIsMaintenanceMode(defaultPlatformSettings.maintenanceMode);
      return;
    }

    try {
      const settings = mergePlatformSettings(JSON.parse(stored));
      setIsMaintenanceMode(settings.maintenanceMode);
    } catch (_error) {
      setIsMaintenanceMode(defaultPlatformSettings.maintenanceMode);
    }
  }, []);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/sign-in');
    }
  }, [isAuthenticated, isLoading, router]);

  const isBlockedByMaintenance = Boolean(
    isMaintenanceMode && (user?.role === 'freelancer' || user?.role === 'job-poster')
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  if (isBlockedByMaintenance) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background p-6">
        <div className="max-w-md w-full border border-border rounded-xl bg-card p-6 text-center space-y-4">
          <h2 className="text-2xl font-bold text-foreground">Platform Under Maintenance</h2>
          <p className="text-sm text-muted-foreground">
            Freelancer and job poster access is temporarily paused. Please check back soon.
          </p>
          <Button
            onClick={() => {
              logout();
              router.push('/sign-in');
            }}
            className="w-full"
          >
            Sign Out
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background text-foreground min-h-screen">
      <Sidebar />
      <Header />
      <main className="lg:ml-64 lg:pt-[73px] pt-16">
        <div className="p-4 md:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
