'use client';

import { useAdmin } from '@/lib/contexts/admin-context';
import { useJobs } from '@/lib/contexts/jobs-context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Eye, Flag } from 'lucide-react';
import { useState } from 'react';

export default function AdminProposals() {
  const { flagProposal } = useAdmin();
  const { proposals, getJobById } = useJobs();
  const [filterStatus, setFilterStatus] = useState<string | null>(null);

  const filteredProposals = proposals.filter(
    proposal => !filterStatus || proposal.status === filterStatus
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-blue-100 text-blue-800';
      case 'accepted':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'completed':
        return 'bg-purple-100 text-purple-800';
      case 'withdrawn':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground mb-2">Proposals Management</h1>
        <p className="text-muted-foreground">Monitor and moderate user proposals</p>
      </div>

      {/* Filter */}
      <Card className="p-6 mb-6">
        <label className="block text-sm font-medium text-foreground mb-2">Filter by Status</label>
        <select
          value={filterStatus || ''}
          onChange={(e) => setFilterStatus(e.target.value || null)}
          className="w-full md:w-48 px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="rejected">Rejected</option>
          <option value="completed">Completed</option>
          <option value="withdrawn">Withdrawn</option>
        </select>
      </Card>

      {/* Proposals Table */}
      <Card className="overflow-hidden">
        <table className="w-full">
          <thead className="bg-secondary border-b border-border">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Proposal ID</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Bid Amount</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Proposal Fee</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Status</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Submitted</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProposals.length > 0 ? (
              filteredProposals.map((proposal) => (
                <tr key={proposal.id} className="border-b border-border hover:bg-secondary/50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-foreground">
                    {proposal.id}
                    <p className="text-xs text-muted-foreground mt-1">
                      {getJobById(proposal.jobId)?.title || proposal.jobId}
                    </p>
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-foreground">
                    {proposal.bidAmountCoins} coins
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">
                    {proposal.proposalFeeCoins} coins
                  </td>
                  <td className="px-6 py-4">
                    <Badge className={getStatusColor(proposal.status)}>
                      {proposal.status.replace('-', ' ')}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">
                    {new Date(proposal.createdAt).toLocaleDateString()}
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
                        onClick={() => flagProposal(proposal.id, 'Suspicious proposal')}
                      >
                        <Flag className="w-4 h-4" />
                        Flag
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                  No proposals found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>

      <p className="text-sm text-muted-foreground mt-4">
        Total proposals: {proposals.length} | Filtered: {filteredProposals.length}
      </p>
    </div>
  );
}
