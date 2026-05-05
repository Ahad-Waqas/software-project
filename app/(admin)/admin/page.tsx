'use client';

import { useEffect } from 'react';
import { useAdmin } from '@/lib/contexts/admin-context';
import { Card } from '@/components/ui/card';
import { Users, Briefcase, FileText, Coins, TrendingUp, Lock } from 'lucide-react';

export default function AdminDashboard() {
  const { stats, getStats, isLoading } = useAdmin();

  useEffect(() => {
    getStats();
  }, [getStats]);

  if (isLoading) {
    return <div className="flex items-center justify-center h-full">Loading...</div>;
  }

  const statCards = [
    {
      title: 'Total Users',
      value: stats?.totalUsers || 0,
      icon: Users,
      color: 'text-blue-500',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Active Jobs',
      value: stats?.totalJobs || 0,
      icon: Briefcase,
      color: 'text-green-500',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Proposals',
      value: stats?.totalProposals || 0,
      icon: FileText,
      color: 'text-purple-500',
      bgColor: 'bg-purple-50',
    },
    {
      title: 'Total Coins',
      value: (stats?.totalCoinsInSystem || 0).toLocaleString(),
      icon: Coins,
      color: 'text-yellow-500',
      bgColor: 'bg-yellow-50',
    },
    {
      title: 'Locked Coins',
      value: (stats?.totalCoinsLocked || 0).toLocaleString(),
      icon: Lock,
      color: 'text-red-500',
      bgColor: 'bg-red-50',
    },
    {
      title: 'Completed Jobs',
      value: stats?.completedJobs || 0,
      icon: TrendingUp,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-50',
    },
  ];

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-foreground mb-2">Admin Dashboard</h1>
      <p className="text-muted-foreground mb-8">Monitor platform activity and manage system resources</p>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">{stat.title}</p>
                  <p className="text-3xl font-bold text-foreground">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Key Metrics */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold text-foreground mb-4">Platform Overview</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <p className="text-sm text-muted-foreground mb-2">Active Users</p>
            <p className="text-2xl font-bold text-foreground">{stats?.activeUsers}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-2">Completion Rate</p>
            <p className="text-2xl font-bold text-foreground">
              {stats?.totalJobs ? Math.round((stats.completedJobs / stats.totalJobs) * 100) : 0}%
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-2">Platform Revenue</p>
            <p className="text-2xl font-bold text-foreground">${stats?.platformRevenue}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-2">Locked Ratio</p>
            <p className="text-2xl font-bold text-foreground">
              {stats?.totalCoinsInSystem
                ? Math.round((stats.totalCoinsLocked / stats.totalCoinsInSystem) * 100)
                : 0}%
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
