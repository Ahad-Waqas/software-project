'use client';

import { useEffect } from 'react';
import { useModerator } from '@/lib/contexts/moderator-context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import {
  AlertCircle,
  Users,
  Briefcase,
  MessageSquare,
  CheckCircle,
  TrendingUp,
} from 'lucide-react';

export default function ModeratorDashboard() {
  const { stats, getStats, reports, getReports } = useModerator();

  useEffect(() => {
    getStats();
    getReports();
  }, [getStats, getReports]);

  const statCards = [
    {
      label: 'Pending Reports',
      value: stats?.pendingReports || 0,
      icon: AlertCircle,
      color: 'text-red-600 bg-red-50',
      href: '/moderator/reports',
    },
    {
      label: 'Flagged Users',
      value: stats?.flaggedUsers || 0,
      icon: Users,
      color: 'text-orange-600 bg-orange-50',
      href: '/moderator/users',
    },
    {
      label: 'Flagged Jobs',
      value: stats?.flaggedJobs || 0,
      icon: Briefcase,
      color: 'text-yellow-600 bg-yellow-50',
      href: '/moderator/jobs',
    },
    {
      label: 'Flagged Proposals',
      value: stats?.flaggedProposals || 0,
      icon: MessageSquare,
      color: 'text-blue-600 bg-blue-50',
      href: '/moderator/proposals',
    },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.label} href={stat.href}>
              <Card className="p-6 cursor-pointer hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-3 rounded-lg ${stat.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
                <p className="text-3xl font-bold text-foreground">{stat.value}</p>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Recent Reports */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-foreground">Recent Reports</h2>
          <Link href="/moderator/reports">
            <Button variant="outline" size="sm">View All</Button>
          </Link>
        </div>

        <div className="space-y-4">
          {reports.slice(0, 5).map(report => (
            <div key={report.id} className="flex items-start justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${
                    report.severity === 'high' ? 'bg-red-100 text-red-800' :
                    report.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {report.severity.toUpperCase()}
                  </span>
                  <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded capitalize">
                    {report.type}
                  </span>
                </div>
                <h3 className="font-semibold text-foreground">{report.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{report.description}</p>
              </div>
              <div className="ml-4">
                <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                  report.status === 'resolved' ? 'bg-green-100 text-green-800' :
                  report.status === 'investigating' ? 'bg-blue-100 text-blue-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/moderator/reports">
          <Card className="p-6 cursor-pointer hover:shadow-lg transition-shadow">
            <AlertCircle className="w-8 h-8 text-red-600 mb-3" />
            <h3 className="font-semibold text-foreground mb-2">Review Reports</h3>
            <p className="text-sm text-muted-foreground">Check and resolve community reports</p>
          </Card>
        </Link>

        <Link href="/moderator/jobs">
          <Card className="p-6 cursor-pointer hover:shadow-lg transition-shadow">
            <Briefcase className="w-8 h-8 text-yellow-600 mb-3" />
            <h3 className="font-semibold text-foreground mb-2">Moderate Jobs</h3>
            <p className="text-sm text-muted-foreground">Review and approve job postings</p>
          </Card>
        </Link>

        <Link href="/moderator/logs">
          <Card className="p-6 cursor-pointer hover:shadow-lg transition-shadow">
            <TrendingUp className="w-8 h-8 text-blue-600 mb-3" />
            <h3 className="font-semibold text-foreground mb-2">View Logs</h3>
            <p className="text-sm text-muted-foreground">Check moderation activity history</p>
          </Card>
        </Link>
      </div>
    </div>
  );
}
