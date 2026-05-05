'use client';

import { useAuth } from '@/lib/contexts/auth-context';
import { useModerator } from '@/lib/contexts/moderator-context';
import { AlertCircle, Clock } from 'lucide-react';
import { useEffect } from 'react';

export function ModeratorHeader() {
  const { user } = useAuth();
  const { stats, getStats } = useModerator();

  useEffect(() => {
    getStats();
  }, [getStats]);

  return (
    <header className="sticky top-0 z-40 bg-background border-b border-border">
      <div className="px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Moderation Dashboard</h1>
          <p className="text-sm text-muted-foreground">Welcome, {user?.name}</p>
        </div>

        {/* Stats Overview */}
        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Pending Reports</p>
            <p className="text-2xl font-bold text-foreground flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-destructive" />
              {stats?.pendingReports || 0}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Resolved Today</p>
            <p className="text-2xl font-bold text-foreground flex items-center gap-2">
              <Clock className="w-5 h-5 text-green-600" />
              {stats?.resolvedToday || 0}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
