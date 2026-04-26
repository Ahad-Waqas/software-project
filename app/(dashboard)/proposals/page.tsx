'use client';

import { useAuth } from '@/lib/contexts/auth-context';
import { useJobs } from '@/lib/contexts/jobs-context';
import { useWallet } from '@/lib/contexts/wallet-context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { FileText, Coins, Clock, ArrowRight, Briefcase } from 'lucide-react';

export default function ProposalsPage() {
  const { user } = useAuth();
  const { proposals, getProposalsByFreelancer, getJobById, acceptProposal, rejectProposal } = useJobs();
  const { lockCoinsForUser } = useWallet();

  let displayProposals = proposals;
  let title = 'Proposals';
  let description = 'Manage your job applications';

  if (user?.role === 'freelancer') {
    displayProposals = getProposalsByFreelancer(user.id);
  } else if (user?.role === 'job-poster') {
    displayProposals = proposals.filter(p => {
      const job = getJobById(p.jobId);
      return job?.posterUserId === user.id;
    });
    title = 'Proposals Received';
    description = 'Review proposals from freelancers';
  }

  const pendingCount = displayProposals.filter(p => p.status === 'pending').length;
  const acceptedCount = displayProposals.filter(p => p.status === 'accepted').length;

  // Group proposals by status for job posters
  const groupedByStatus = user?.role === 'job-poster' 
    ? {
        pending: displayProposals.filter(p => p.status === 'pending'),
        accepted: displayProposals.filter(p => p.status === 'accepted'),
        rejected: displayProposals.filter(p => p.status === 'rejected'),
      }
    : null;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">{title}</h1>
        <p className="text-muted-foreground mt-2">{description}</p>
      </div>

      {/* Stats */}
      {displayProposals.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-4">
            <p className="text-muted-foreground text-sm mb-1">Total Proposals</p>
            <p className="text-2xl font-bold text-foreground">{displayProposals.length}</p>
          </Card>
          <Card className="p-4">
            <p className="text-muted-foreground text-sm mb-1">Pending</p>
            <p className="text-2xl font-bold text-foreground">{pendingCount}</p>
          </Card>
          <Card className="p-4">
            <p className="text-muted-foreground text-sm mb-1">Accepted</p>
            <p className="text-2xl font-bold text-foreground">{acceptedCount}</p>
          </Card>
        </div>
      )}

      {/* Proposals List */}
      {displayProposals.length === 0 ? (
        <Card className="p-12 text-center">
          <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No proposals yet</h3>
          <p className="text-muted-foreground mb-6">
            {user?.role === 'freelancer'
              ? 'Start by browsing jobs and submitting proposals'
              : 'When freelancers submit proposals, they will appear here'}
          </p>
          {user?.role === 'freelancer' && (
            <Link href="/jobs">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                Browse Jobs
              </Button>
            </Link>
          )}
        </Card>
      ) : user?.role === 'job-poster' ? (
        // Job Poster View - Group by status
        <div className="space-y-8">
          {/* Pending Proposals */}
          {groupedByStatus?.pending && groupedByStatus.pending.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-yellow-500" />
                <h2 className="text-lg font-bold text-foreground">Pending Review ({groupedByStatus.pending.length})</h2>
              </div>
              {groupedByStatus.pending.map(proposal => (
                <ProposalCard
                  key={proposal.id}
                  proposal={proposal}
                  jobTitle={getJobById(proposal.jobId)?.title || 'Job'}
                  isJobPoster
                  onAccept={() => {
                    const proposalJob = getJobById(proposal.jobId);
                    if (!proposalJob) return;
                    const locked = lockCoinsForUser(
                      proposalJob.posterUserId,
                      proposal.bidAmountCoins,
                      proposal.id,
                      proposal.jobId
                    );
                    if (!locked) {
                      return;
                    }
                    acceptProposal(proposal.id, proposal.jobId);
                  }}
                  onReject={() => rejectProposal(proposal.id)}
                />
              ))}
            </div>
          )}

          {/* Accepted Proposals */}
          {groupedByStatus?.accepted && groupedByStatus.accepted.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                <h2 className="text-lg font-bold text-foreground">Accepted ({groupedByStatus.accepted.length})</h2>
              </div>
              {groupedByStatus.accepted.map(proposal => (
                <ProposalCard
                  key={proposal.id}
                  proposal={proposal}
                  jobTitle={getJobById(proposal.jobId)?.title || 'Job'}
                  isJobPoster
                  onAccept={() => {}}
                  onReject={() => {}}
                />
              ))}
            </div>
          )}

          {/* Rejected Proposals */}
          {groupedByStatus?.rejected && groupedByStatus.rejected.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-red-500" />
                <h2 className="text-lg font-bold text-foreground">Rejected ({groupedByStatus.rejected.length})</h2>
              </div>
              {groupedByStatus.rejected.map(proposal => (
                <ProposalCard
                  key={proposal.id}
                  proposal={proposal}
                  jobTitle={getJobById(proposal.jobId)?.title || 'Job'}
                  isJobPoster
                  onAccept={() => {}}
                  onReject={() => {}}
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        // Freelancer View
        <div className="space-y-4">
          {displayProposals.map(proposal => (
            <ProposalCard
              key={proposal.id}
              proposal={proposal}
              jobTitle={getJobById(proposal.jobId)?.title || 'Job'}
              onAccept={() => {}}
              onReject={() => {}}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ProposalCard({
  proposal,
  jobTitle,
  isJobPoster = false,
  onAccept,
  onReject,
}: {
  proposal: any;
  jobTitle: string;
  isJobPoster?: boolean;
  onAccept: () => void;
  onReject: () => void;
}) {
  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20',
    accepted: 'bg-green-500/10 text-green-600 border-green-500/20',
    rejected: 'bg-red-500/10 text-red-600 border-red-500/20',
    completed: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  };

  return (
    <Card className="p-6 hover:border-primary transition-all">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-bold text-foreground mb-1">{jobTitle}</h3>
          <p className="text-sm text-muted-foreground">
            Submitted {new Date(proposal.createdAt).toLocaleDateString()}
          </p>
        </div>
        <div className={`px-3 py-1 rounded border text-xs font-medium capitalize ${statusColors[proposal.status]}`}>
          {proposal.status}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 pb-4 border-b border-border">
        <div>
          <p className="text-xs text-muted-foreground mb-1">Bid Amount</p>
          <p className="font-bold text-foreground flex items-center gap-1">
            <Coins className="w-4 h-4" />
            {proposal.bidAmountCoins || 0} coins
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground mb-1">Duration</p>
          <p className="font-bold text-foreground flex items-center gap-1">
            <Clock className="w-4 h-4" />
            {proposal.estimatedDuration}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground mb-1">Timeline</p>
          <p className="font-bold text-foreground">{proposal.timeline}</p>
        </div>
      </div>

      <p className="text-foreground text-sm mb-4 line-clamp-2">{proposal.coverLetter}</p>

      <div className="flex gap-3">
        <Link href={`/proposals/${proposal.id}`} className="flex-1">
          <Button variant="outline" className="w-full">
            View Details
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </Link>
        {isJobPoster && proposal.status === 'pending' && (
          <>
            <Button className="flex-1 bg-green-600 hover:bg-green-700 text-white" onClick={onAccept}>
              Accept
            </Button>
            <Button variant="destructive" className="flex-1" onClick={onReject}>
              Reject
            </Button>
          </>
        )}
      </div>
    </Card>
  );
}
