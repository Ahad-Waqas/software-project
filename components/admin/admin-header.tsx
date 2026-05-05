'use client';

import { useAuth } from '@/lib/contexts/auth-context';
import { useAdmin } from '@/lib/contexts/admin-context';
import { Bell, AlertTriangle } from 'lucide-react';
import { useEffect } from 'react';

export default function AdminHeader() {
  const { user } = useAuth();
  const { getReports, reports } = useAdmin();

  useEffect(() => {
    getReports();
  }, [getReports]);

  const pendingReports = reports.filter(r => r.status === 'pending').length;

  return (
    <header className="bg-card border-b border-border px-6 py-4 flex items-center justify-between">
      <div>
        <h2 className="text-xl font-semibold text-foreground">Admin Dashboard</h2>
        <p className="text-sm text-muted-foreground">Welcome back, {user?.name}</p>
      </div>

      <div className="flex items-center gap-4">
        {/* Notifications */}
        <div className="relative">
          <button className="p-2 hover:bg-secondary rounded-lg transition-colors relative">
            <Bell className="w-5 h-5 text-foreground" />
            {pendingReports > 0 && (
              <span className="absolute top-0 right-0 w-5 h-5 bg-destructive text-destructive-foreground text-xs rounded-full flex items-center justify-center">
                {pendingReports}
              </span>
            )}
          </button>
        </div>

        {/* Alert Badge */}
        {pendingReports > 0 && (
          <div className="flex items-center gap-2 px-3 py-1 bg-destructive/10 text-destructive rounded-lg">
            <AlertTriangle className="w-4 h-4" />
            <span className="text-sm font-medium">{pendingReports} pending reports</span>
          </div>
        )}

        {/* User Info */}
        <div className="text-right">
          <p className="text-sm font-medium text-foreground">{user?.name}</p>
          <p className="text-xs text-muted-foreground">Administrator</p>
        </div>
      </div>
    </header>
  );
}
