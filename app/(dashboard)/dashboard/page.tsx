'use client';

import { useAuth } from '@/lib/contexts/auth-context';
import { useJobs } from '@/lib/contexts/jobs-context';
import { useWallet } from '@/lib/contexts/wallet-context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import {
  TrendingUp,
  Briefcase,
  FileText,
  Wallet,
  Clock,
  Star,
  ArrowRight,
} from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();
  const { myJobs, myProposals } = useJobs();
  const { wallet } = useWallet();

  if (user?.role === 'freelancer') {
    return <FreelancerDashboard />;
  } else if (user?.role === 'job-poster') {
    return <JobPosterDashboard />;
  } else {
    return <AdminDashboard />;
  }
}

function FreelancerDashboard() {
  const { user } = useAuth();
  const { myProposals } = useJobs();
  const { wallet } = useWallet();

  const stats = [
    {
      label: 'Available Coins',
      value: `${wallet?.availableCoins || 0} coins`,
      icon: Wallet,
      color: 'bg-blue-500/10 text-blue-600',
    },
    {
      label: 'Proposals Sent',
      value: myProposals.length.toString(),
      icon: FileText,
      color: 'bg-purple-500/10 text-purple-600',
    },
    {
      label: 'Rating',
      value: (user?.rating || 4.8).toString(),
      icon: Star,
      color: 'bg-yellow-500/10 text-yellow-600',
    },
    {
      label: 'Total Earnings',
      value: `$${user?.totalEarnings || 0}`,
      icon: TrendingUp,
      color: 'bg-green-500/10 text-green-600',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Welcome back, {user?.name}! 👋</h1>
        <p className="text-muted-foreground mt-2">Here&apos;s what&apos;s happening with your account</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-muted-foreground text-sm font-medium">{stat.label}</h3>
                <div className={`p-2 rounded-lg ${stat.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            </Card>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Proposals */}
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-foreground">Recent Proposals</h2>
            <Link href="/proposals" className="text-primary hover:underline text-sm font-medium">
              View all
            </Link>
          </div>
          {myProposals.length === 0 ? (
            <p className="text-muted-foreground text-sm py-8">No proposals yet. Start browsing jobs!</p>
          ) : (
            <div className="space-y-3">
              {myProposals.slice(0, 3).map((proposal) => (
                <div key={proposal.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Job ID: {proposal.jobId}</p>
                    <p className="text-sm text-muted-foreground">${proposal.bidAmount}</p>
                  </div>
                  <div className="px-3 py-1 bg-primary/20 text-primary text-xs font-medium rounded capitalize">
                    {proposal.status}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Quick Actions */}
        <Card className="p-6">
          <h2 className="text-lg font-bold text-foreground mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link href="/jobs" className="w-full block">
              <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                <Briefcase className="w-4 h-4 mr-2" />
                Browse Jobs
              </Button>
            </Link>
            <Link href="/profile" className="w-full block">
              <Button variant="outline" className="w-full">
                Update Profile
              </Button>
            </Link>
            <Link href="/wallet" className="w-full block">
              <Button variant="outline" className="w-full">
                <Wallet className="w-4 h-4 mr-2" />
                Buy Coins
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}

function JobPosterDashboard() {
  const { user } = useAuth();
  const { myJobs } = useJobs();
  const { wallet } = useWallet();

  const stats = [
    {
      label: 'Jobs Posted',
      value: myJobs.length.toString(),
      icon: Briefcase,
      color: 'bg-blue-500/10 text-blue-600',
    },
    {
      label: 'Active Proposals',
      value: myJobs.reduce((sum, job) => sum + job.proposals.length, 0).toString(),
      icon: FileText,
      color: 'bg-purple-500/10 text-purple-600',
    },
    {
      label: 'Wallet Balance',
      value: `${wallet?.availableCoins || 0} coins`,
      icon: Wallet,
      color: 'bg-green-500/10 text-green-600',
    },
    {
      label: 'Total Spent',
      value: `$${wallet?.totalSpent || 0}`,
      icon: TrendingUp,
      color: 'bg-orange-500/10 text-orange-600',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Welcome back, {user?.name}! 👋</h1>
        <p className="text-muted-foreground mt-2">Manage your projects and hire talented freelancers</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-muted-foreground text-sm font-medium">{stat.label}</h3>
                <div className={`p-2 rounded-lg ${stat.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            </Card>
          );
        })}
      </div>

      {/* Active Jobs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-foreground">Your Active Jobs</h2>
            <Link href="/my-jobs" className="text-primary hover:underline text-sm font-medium">
              View all
            </Link>
          </div>
          {myJobs.length === 0 ? (
            <p className="text-muted-foreground text-sm py-8">No jobs posted yet. Create your first job!</p>
          ) : (
            <div className="space-y-3">
              {myJobs.slice(0, 3).map((job) => (
                <div key={job.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-foreground truncate">{job.title}</p>
                    <p className="text-sm text-muted-foreground">${job.budget} • {job.proposals.length} proposals</p>
                  </div>
                  <div className="px-3 py-1 bg-primary/20 text-primary text-xs font-medium rounded capitalize">
                    {job.status}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Quick Actions */}
        <Card className="p-6">
          <h2 className="text-lg font-bold text-foreground mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link href="/post-job" className="w-full block">
              <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                <FileText className="w-4 h-4 mr-2" />
                Post New Job
              </Button>
            </Link>
            <Link href="/proposals" className="w-full block">
              <Button variant="outline" className="w-full">
                View Proposals
              </Button>
            </Link>
            <Link href="/wallet" className="w-full block">
              <Button variant="outline" className="w-full">
                <Wallet className="w-4 h-4 mr-2" />
                Add Funds
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}

function AdminDashboard() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-2">Manage platform users and reports</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-muted-foreground text-sm font-medium">Total Users</h3>
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-600">
              <Briefcase className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-foreground">1,234</p>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-muted-foreground text-sm font-medium">Active Jobs</h3>
            <div className="p-2 rounded-lg bg-green-500/10 text-green-600">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-foreground">456</p>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-muted-foreground text-sm font-medium">Pending Reports</h3>
            <div className="p-2 rounded-lg bg-red-500/10 text-red-600">
              <AlertCircle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-bold text-foreground">12</p>
        </Card>
      </div>
    </div>
  );
}

import { AlertCircle } from 'lucide-react';
