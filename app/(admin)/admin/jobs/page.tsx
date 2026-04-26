'use client';

import { useAdmin } from '@/lib/contexts/admin-context';
import { useJobs } from '@/lib/contexts/jobs-context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Trash2, Eye, Flag } from 'lucide-react';
import { useState } from 'react';

export default function AdminJobs() {
  const { flagProposal } = useAdmin();
  const { jobs, proposals, deleteJob: deleteJobFromContext } = useJobs();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string | null>(null);

  const filteredJobs = jobs.filter(
    job =>
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (!filterStatus || job.status === filterStatus)
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-green-100 text-green-800';
      case 'in-progress':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-purple-100 text-purple-800';
      case 'closed':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'entry':
        return 'text-green-600';
      case 'intermediate':
        return 'text-yellow-600';
      case 'expert':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground mb-2">Jobs Management</h1>
        <p className="text-muted-foreground">Monitor and manage job postings</p>
      </div>

      {/* Filters */}
      <Card className="p-6 mb-6">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Search</label>
            <input
              type="text"
              placeholder="Search jobs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Status</label>
            <select
              value={filterStatus || ''}
              onChange={(e) => setFilterStatus(e.target.value || null)}
              className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">All Status</option>
              <option value="open">Open</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Jobs Table */}
      <Card className="overflow-hidden">
        <table className="w-full">
          <thead className="bg-secondary border-b border-border">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Job Title</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Budget (Coins)</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Level</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Status</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Locked Coins</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredJobs.length > 0 ? (
              filteredJobs.map((job) => (
                <tr key={job.id} className="border-b border-border hover:bg-secondary/50 transition-colors">
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-foreground">{job.title}</p>
                      <p className="text-xs text-muted-foreground">{job.category}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-semibold text-foreground">{job.budgetCoins} coins</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className={`font-medium capitalize ${getLevelColor(job.level)}`}>{job.level}</p>
                  </td>
                  <td className="px-6 py-4">
                    <Badge className={getStatusColor(job.status)}>
                      {job.status.replace('-', ' ')}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-semibold text-foreground">{job.lockedCoins} coins</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" className="gap-2">
                        <Eye className="w-4 h-4" />
                        View
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-2 text-yellow-600 hover:text-yellow-700"
                        onClick={() => flagProposal(job.id, 'Suspicious job posting')}
                      >
                        <Flag className="w-4 h-4" />
                        Flag
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        className="gap-2"
                        onClick={() => deleteJobFromContext(job.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                  No jobs found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>

      <p className="text-sm text-muted-foreground mt-4">
        Total jobs: {jobs.length} | Filtered: {filteredJobs.length} | Related proposals: {proposals.filter(p => filteredJobs.some(j => j.id === p.jobId)).length}
      </p>
    </div>
  );
}
