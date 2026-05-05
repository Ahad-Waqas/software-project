'use client';

import { ModeratorSidebar } from '@/components/moderator/moderator-sidebar';
import { ModeratorHeader } from '@/components/moderator/moderator-header';
import { useRoleGuard } from '@/lib/hooks/use-role-guard';

export default function ModeratorLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { isLoading, isAuthorized } = useRoleGuard('moderator');

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary mb-4 animate-pulse"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return null;
  }

  return (
    <div className="flex h-screen bg-background">
      <ModeratorSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <ModeratorHeader />
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
