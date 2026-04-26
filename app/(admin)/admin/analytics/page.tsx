'use client';

import { useEffect } from 'react';
import { useAdmin } from '@/lib/contexts/admin-context';
import { useWallet } from '@/lib/contexts/wallet-context';
import { Card } from '@/components/ui/card';
import { BarChart3, TrendingUp, Users, DollarSign } from 'lucide-react';

export default function AdminAnalytics() {
  const { stats, getStats, isLoading } = useAdmin();
  const { wallets } = useWallet();

  const walletList = Object.values(wallets);
  const totalCoinsInSystem = walletList.reduce((sum, item) => sum + item.availableCoins + item.lockedCoins, 0);
  const totalCoinsLocked = walletList.reduce((sum, item) => sum + item.lockedCoins, 0);
  const totalCoinsAvailable = walletList.reduce((sum, item) => sum + item.availableCoins, 0);

  useEffect(() => {
    getStats();
  }, [getStats]);

  if (isLoading) {
    return <div className="flex items-center justify-center h-full">Loading...</div>;
  }

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground mb-2">Platform Analytics</h1>
        <p className="text-muted-foreground">Monitor platform performance and growth metrics</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Total Users</p>
              <p className="text-3xl font-bold text-foreground">{stats?.totalUsers}</p>
            </div>
            <Users className="w-10 h-10 text-blue-500 opacity-50" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Active Users</p>
              <p className="text-3xl font-bold text-foreground">{stats?.activeUsers}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {stats?.totalUsers ? Math.round((stats.activeUsers / stats.totalUsers) * 100) : 0}% active
              </p>
            </div>
            <TrendingUp className="w-10 h-10 text-green-500 opacity-50" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Completed Jobs</p>
              <p className="text-3xl font-bold text-foreground">{stats?.completedJobs}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {stats?.totalJobs ? Math.round((stats.completedJobs / stats.totalJobs) * 100) : 0}% completion rate
              </p>
            </div>
            <BarChart3 className="w-10 h-10 text-purple-500 opacity-50" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Platform Revenue</p>
              <p className="text-3xl font-bold text-foreground">${stats?.platformRevenue}</p>
            </div>
            <DollarSign className="w-10 h-10 text-yellow-500 opacity-50" />
          </div>
        </Card>
      </div>

      {/* Detailed Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card className="p-6">
          <h2 className="text-xl font-semibold text-foreground mb-6">Coin System Health</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Total Coins in System</span>
              <span className="text-lg font-semibold text-foreground">
                {totalCoinsInSystem.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Coins Currently Locked</span>
              <span className="text-lg font-semibold text-foreground">
                {totalCoinsLocked.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Available Coins</span>
              <span className="text-lg font-semibold text-foreground">
                {totalCoinsAvailable.toLocaleString()}
              </span>
            </div>
            <div className="pt-4 border-t border-border">
              <div className="w-full bg-secondary rounded-full h-2 overflow-hidden">
                <div
                  className="bg-yellow-500 h-full"
                  style={{
                    width: `${
                      totalCoinsInSystem
                        ? (totalCoinsLocked / totalCoinsInSystem) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {totalCoinsInSystem
                  ? Math.round((totalCoinsLocked / totalCoinsInSystem) * 100)
                  : 0}% of coins locked
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-xl font-semibold text-foreground mb-6">Platform Activity</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Total Jobs Posted</span>
              <span className="text-lg font-semibold text-foreground">{stats?.totalJobs}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Active Jobs</span>
              <span className="text-lg font-semibold text-foreground">
                {(stats?.totalJobs || 0) - (stats?.completedJobs || 0)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Total Proposals</span>
              <span className="text-lg font-semibold text-foreground">{stats?.totalProposals}</span>
            </div>
            <div className="pt-4 border-t border-border">
              <span className="text-xs text-muted-foreground">
                Avg proposals per job: {stats?.totalJobs ? (stats.totalProposals / stats.totalJobs).toFixed(1) : 0}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Growth Chart Placeholder */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold text-foreground mb-6">Platform Growth</h2>
        <div className="h-64 flex items-center justify-center bg-secondary/50 rounded-lg border-2 border-dashed border-border">
          <p className="text-muted-foreground">Growth chart visualization coming soon</p>
        </div>
      </Card>
    </div>
  );
}
