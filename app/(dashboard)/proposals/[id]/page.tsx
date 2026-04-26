'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';
import { useJobs } from '@/lib/contexts/jobs-context';
import { useAuth } from '@/lib/contexts/auth-context';
import { useWallet } from '@/lib/contexts/wallet-context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  User,
  Coins,
  Clock,
  MessageSquare,
  CheckCircle,
  XCircle,
} from 'lucide-react';

export default function ProposalDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { proposals, getJobById, acceptProposal, rejectProposal, updateProposalStatus, updateJobStatus } = useJobs();
  const { lockCoinsForUser, releasePaymentToFreelancer } = useWallet();
  const [actionError, setActionError] = useState('');
  
  const proposal = proposals.find(p => p.id === id as string);
  const job = proposal ? getJobById(proposal.jobId) : null;
  const canMessageFreelancer = !!user && user.role === 'job-poster' && !!job && job.posterUserId === user.id;
  const canManageProposal = !!user && user.role === 'job-poster' && !!job && job.posterUserId === user.id;

  if (!proposal || !job) {
    return (
      <div className="space-y-8">
        <Link href="/proposals" className="flex items-center gap-2 text-primary hover:underline">
          <ArrowLeft className="w-5 h-5" />
          Back to Proposals
        </Link>
        <Card className="p-12 text-center">
          <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-semibold text-foreground">Proposal not found</h3>
        </Card>
      </div>
    );
  }

  const handleAcceptProposal = () => {
    if (!canManageProposal) return;
    setActionError('');

    const lockSuccess = lockCoinsForUser(job.posterUserId, proposal.bidAmountCoins, proposal.id, job.id);
    if (!lockSuccess) {
      setActionError('Insufficient wallet balance to accept this proposal.');
      return;
    }

    acceptProposal(proposal.id, job.id);
  };

  const handleRejectProposal = () => {
    if (!canManageProposal) return;
    setActionError('');
    rejectProposal(proposal.id);
  };

  const handleCompleteProposal = () => {
    if (!canManageProposal || proposal.status !== 'accepted') return;
    setActionError('');

    const releaseSuccess = releasePaymentToFreelancer(
      job.posterUserId,
      proposal.freelancerId,
      job.id,
      proposal.bidAmountCoins,
      5
    );

    if (!releaseSuccess) {
      setActionError('Unable to release locked coins. Please verify locked balance.');
      return;
    }

    updateProposalStatus(proposal.id, 'completed');
    updateJobStatus(job.id, 'completed');
  };

  return (
    <div className="space-y-6">
      <Link href="/proposals" className="flex items-center gap-2 text-primary hover:underline font-medium">
        <ArrowLeft className="w-5 h-5" />
        Back to Proposals
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Proposal Details */}
        <Card className="p-8 lg:col-span-2 space-y-6">
          {/* Header */}
          <div>
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">Proposal for {job.title}</h1>
                <p className="text-muted-foreground">Job ID: {job.id}</p>
              </div>
              <span className={`text-sm font-bold px-3 py-1 rounded ${
                proposal.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                proposal.status === 'accepted' ? 'bg-green-100 text-green-800' :
                proposal.status === 'rejected' ? 'bg-red-100 text-red-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {proposal.status.charAt(0).toUpperCase() + proposal.status.slice(1)}
              </span>
            </div>
          </div>

          {/* Freelancer Info */}
          <div className="border-t border-border pt-6">
            <h2 className="text-lg font-bold text-foreground mb-4">Freelancer Information</h2>
            <div className="flex items-center gap-4 p-4 bg-secondary/50 rounded-lg">
              <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center">
                <User className="w-8 h-8 text-primary" />
              </div>
              <div>
                <p className="font-bold text-foreground">Freelancer {proposal.freelancerId.slice(0, 12)}</p>
                <p className="text-muted-foreground text-sm">ID: {proposal.freelancerId}</p>
              </div>
            </div>
          </div>

          {/* Proposal Details */}
          <div className="border-t border-border pt-6">
            <h2 className="text-lg font-bold text-foreground mb-4">Proposal Details</h2>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="p-4 bg-secondary/30 rounded-lg">
                <p className="text-xs text-muted-foreground mb-1">Bid Amount</p>
                <div className="flex items-center gap-2">
                  <Coins className="w-5 h-5 text-primary" />
                  <p className="text-2xl font-bold text-foreground">{proposal.bidAmountCoins}</p>
                </div>
              </div>
              <div className="p-4 bg-secondary/30 rounded-lg">
                <p className="text-xs text-muted-foreground mb-1">Estimated Duration</p>
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary" />
                  <p className="text-lg font-bold text-foreground">{proposal.estimatedDuration}</p>
                </div>
              </div>
            </div>

            <div className="p-4 bg-secondary/30 rounded-lg mb-6">
              <p className="text-xs text-muted-foreground mb-2">Timeline</p>
              <p className="text-foreground">{proposal.timeline}</p>
            </div>

            <div className="p-4 bg-secondary/30 rounded-lg">
              <p className="text-xs text-muted-foreground mb-2">Cover Letter</p>
              <p className="text-foreground whitespace-pre-wrap leading-relaxed">{proposal.coverLetter}</p>
            </div>
          </div>

          {/* Job Info */}
          <div className="border-t border-border pt-6">
            <h2 className="text-lg font-bold text-foreground mb-4">Job Information</h2>
            <div className="p-4 bg-primary/5 rounded-lg space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Job Title</span>
                <span className="font-bold text-foreground">{job.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Budget</span>
                <span className="font-bold text-foreground">{job.budgetCoins || 0} coins</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Category</span>
                <span className="font-bold text-foreground">{job.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Level</span>
                <span className="font-bold text-foreground capitalize">{job.level}</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Sidebar */}
        <div className="space-y-4">
          <Card className="p-6 sticky top-24">
            <h3 className="font-bold text-foreground mb-4">Proposal Summary</h3>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Bid Amount</p>
                <p className="text-2xl font-bold text-primary">{proposal.bidAmountCoins} coins</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Status</p>
                <span className={`text-xs font-bold px-2 py-1 rounded ${
                  proposal.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                  proposal.status === 'accepted' ? 'bg-green-100 text-green-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {proposal.status.charAt(0).toUpperCase() + proposal.status.slice(1)}
                </span>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Submitted</p>
                <p className="text-sm font-medium text-foreground">{new Date(proposal.createdAt).toLocaleDateString()}</p>
              </div>
            </div>

            {proposal.status === 'pending' && (
              <div className="mt-6 space-y-2">
                <Button className="w-full bg-green-600 hover:bg-green-700" onClick={handleAcceptProposal}>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Accept Proposal
                </Button>
                <Button variant="destructive" className="w-full" onClick={handleRejectProposal}>
                  <XCircle className="w-4 h-4 mr-2" />
                  Reject Proposal
                </Button>
              </div>
            )}

            {proposal.status === 'accepted' && canManageProposal && (
              <Button className="w-full mt-6" onClick={handleCompleteProposal}>
                Mark as Completed & Release Payment
              </Button>
            )}

            {actionError && (
              <p className="text-sm text-destructive mt-3">{actionError}</p>
            )}

            {canMessageFreelancer && (
              <Link
                href={`/messages?recipientId=${proposal.freelancerId}&jobId=${proposal.jobId}`}
                className="block mt-6"
              >
                <Button className="w-full" variant="outline">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Message Freelancer
                </Button>
              </Link>
            )}

            {proposal.status === 'accepted' && (
              <div className="mt-6 p-3 bg-green-100 rounded-lg">
                <p className="text-sm text-green-800 font-medium">This proposal has been accepted</p>
              </div>
            )}

            {proposal.status === 'rejected' && (
              <div className="mt-6 p-3 bg-red-100 rounded-lg">
                <p className="text-sm text-red-800 font-medium">This proposal was rejected</p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
