'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '@/lib/contexts/auth-context';
import { useJobs } from '@/lib/contexts/jobs-context';
import { useWallet } from '@/lib/contexts/wallet-context';
import { useReports } from '@/lib/contexts/reports-context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  ArrowLeft,
  Coins,
  Clock,
  Briefcase,
  Heart,
  Share2,
  Flag,
  Calendar,
  TrendingUp,
  User,
  MessageSquare,
  CheckCircle,
  XCircle,
  Loader,
} from 'lucide-react';

export default function JobDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { getJobById, isSaved, saveJob, unsaveJob, getProposalsByJob, acceptProposal, rejectProposal } = useJobs();
  const { lockCoinsForUser } = useWallet();
  const { createReport } = useReports();
  const job = getJobById(id as string);
  const proposals = getProposalsByJob(id as string);
  const [acceptingId, setAcceptingId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');
  const [reportReason, setReportReason] = useState('');
  const [showReportForm, setShowReportForm] = useState(false);
  
  const isJobPoster = user && job && user.id === job.posterUserId;

  const handleAcceptProposal = (proposalId: string) => {
    setAcceptingId(proposalId);
    setTimeout(() => {
      const acceptedProposal = proposals.find(p => p.id === proposalId);
      if (!job || !acceptedProposal) {
        setAcceptingId(null);
        return;
      }

      const locked = lockCoinsForUser(job.posterUserId, acceptedProposal.bidAmountCoins, proposalId, job.id);
      if (!locked) {
        setActionError('Insufficient wallet balance to accept this proposal.');
        setAcceptingId(null);
        return;
      }

      acceptProposal(proposalId, id as string);
      setActionError('');
      setAcceptingId(null);
    }, 1000);
  };

  const handleRejectProposal = (proposalId: string) => {
    setRejectingId(proposalId);
    setTimeout(() => {
      rejectProposal(proposalId);
      setRejectingId(null);
    }, 500);
  };

  if (!job) {
    return (
      <div className="space-y-8">
        <Link href="/jobs" className="flex items-center gap-2 text-primary hover:underline">
          <ArrowLeft className="w-5 h-5" />
          Back to Jobs
        </Link>
        <Card className="p-12 text-center">
          <Briefcase className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-semibold text-foreground">Job not found</h3>
        </Card>
      </div>
    );
  }

  const handleSaveJob = () => {
    if (isSaved(job.id)) {
      unsaveJob(job.id);
    } else {
      saveJob(job.id);
    }
  };

  const handleReportJob = () => {
    if (!user || !reportReason.trim()) return;
    createReport({
      type: 'job',
      title: 'Job reported by user',
      description: `Job ID: ${job.id}`,
      reason: reportReason.trim(),
      severity: 'medium',
      reportedBy: user.id,
      queue: 'moderator',
    });
    setReportReason('');
    setShowReportForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Link href="/jobs" className="flex items-center gap-2 text-primary hover:underline font-medium">
        <ArrowLeft className="w-5 h-5" />
        Back to Jobs
      </Link>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Job Details */}
        <Card className="p-8 lg:col-span-2 space-y-6">
          {/* Header */}
          <div>
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-foreground mb-2">{job.title}</h1>
                <p className="text-primary font-medium">{job.category}</p>
              </div>
              <button
                onClick={handleSaveJob}
                className="p-3 rounded-lg hover:bg-muted transition-colors"
              >
                <Heart
                  className={`w-6 h-6 ${
                    isSaved(job.id)
                      ? 'fill-destructive text-destructive'
                      : 'text-muted-foreground hover:text-destructive'
                  }`}
                />
              </button>
            </div>

            {/* Meta Info */}
            <div className="flex flex-wrap gap-4 pt-4 border-t border-border">
              <div className="flex items-center gap-2">
                <Coins className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Budget</p>
                  <p className="font-bold text-foreground">{job.budgetCoins || 0} coins {job.budgetType === 'hourly' && '/ hour'}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Duration</p>
                  <p className="font-bold text-foreground">{job.duration}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Level</p>
                  <p className="font-bold text-foreground capitalize">{job.level}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Posted</p>
                  <p className="font-bold text-foreground">{new Date(job.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h2 className="text-lg font-bold text-foreground mb-3">Job Description</h2>
            <p className="text-foreground whitespace-pre-wrap leading-relaxed">{job.description}</p>
          </div>

          {/* Skills Required */}
          <div>
            <h2 className="text-lg font-bold text-foreground mb-3">Required Skills</h2>
            <div className="flex flex-wrap gap-2">
              {job.skills.map(skill => (
                <span
                  key={skill}
                  className="px-3 py-1.5 bg-primary/10 text-primary rounded-lg font-medium text-sm"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 p-4 bg-secondary/50 rounded-lg">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Proposals</p>
              <p className="text-2xl font-bold text-foreground">{proposals.length}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Views</p>
              <p className="text-2xl font-bold text-foreground">{job.views || 0}</p>
            </div>
          </div>
        </Card>

        {/* Sidebar */}
        <div className="space-y-4">
          {!isJobPoster ? (
            <>
              {/* Apply Card */}
              <Card className="p-6 sticky top-24">
                <h3 className="text-lg font-bold text-foreground mb-4">Ready to Apply?</h3>
                <p className="text-sm text-muted-foreground mb-6">
                  Submit a proposal to show the client why you&apos;re the perfect fit for this project.
                </p>
                <Link href={`/jobs/${job.id}/proposal`} className="w-full block">
                  <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-12">
                    Submit Proposal
                  </Button>
                </Link>

                <button className="w-full mt-3 flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-border text-foreground hover:bg-muted transition-colors">
                  <Share2 className="w-4 h-4" />
                  Share
                </button>

                <button
                  onClick={() => setShowReportForm(prev => !prev)}
                  className="w-full mt-3 flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-border text-destructive hover:bg-destructive/5 transition-colors"
                >
                  <Flag className="w-4 h-4" />
                  Report
                </button>
                {showReportForm && (
                  <div className="mt-3 border border-destructive/30 rounded-lg p-3">
                    <p className="text-sm font-medium text-foreground mb-2">Report reason</p>
                    <Textarea
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      placeholder="Enter why this job should be reviewed..."
                      className="mb-2"
                    />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={handleReportJob} disabled={!reportReason.trim()}>
                        Submit
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setShowReportForm(false);
                          setReportReason('');
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </Card>

              {/* Stats Card */}
              <Card className="p-6">
                <h3 className="font-bold text-foreground mb-4">Job Stats</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Status</span>
                    <span className="font-medium text-foreground capitalize px-2 py-1 bg-primary/10 text-primary rounded text-xs">
                      {job.status}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Proposals</span>
                    <span className="font-medium text-foreground">{proposals.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Experience</span>
                    <span className="font-medium text-foreground capitalize">{job.level}</span>
                  </div>
                </div>
              </Card>
            </>
          ) : (
            <>
              {/* Job Overview for Poster */}
              <Card className="p-6 sticky top-24 bg-gradient-to-br from-primary/10 to-primary/5">
                <h3 className="text-lg font-bold text-foreground mb-4">Job Overview</h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Budget</p>
                    <p className="text-2xl font-bold text-foreground">{job.budgetCoins || 0} coins</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Locked Coins</p>
                    <p className="text-lg font-bold text-primary">{job.lockedCoins || 0} coins</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Status</p>
                    <p className="capitalize px-2 py-1 bg-primary/10 text-primary rounded text-xs font-medium w-fit">
                      {job.status}
                    </p>
                  </div>
                </div>
              </Card>

              {/* Proposals Summary */}
              <Card className="p-6">
                <h3 className="font-bold text-foreground mb-4">Proposals Summary</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Proposals</span>
                    <span className="font-bold text-foreground">{proposals.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Pending</span>
                    <span className="font-bold text-foreground">{proposals.filter(p => p.status === 'pending').length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Accepted</span>
                    <span className="font-bold text-primary">{proposals.filter(p => p.status === 'accepted').length}</span>
                  </div>
                </div>
              </Card>
            </>
          )}
        </div>
      </div>

      {/* Proposals Section for Job Posters */}
      {isJobPoster && proposals.length > 0 && (
        <div className="mt-8">
          <h2 className="text-2xl font-bold text-foreground mb-6">Proposals Received</h2>
          <div className="grid gap-4">
            {proposals.map(proposal => (
              <Card key={proposal.id} className="p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                        <User className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <p className="font-bold text-foreground">Freelancer {proposal.freelancerId.slice(0, 8)}</p>
                        <p className="text-sm text-muted-foreground">{proposal.estimatedDuration} • {proposal.timeline}</p>
                      </div>
                    </div>
                    <p className="text-foreground mb-3 line-clamp-2">{proposal.coverLetter}</p>
                    <div className="flex gap-4">
                      <div>
                        <p className="text-xs text-muted-foreground">Bid Amount</p>
                        <p className="font-bold text-foreground">{proposal.bidAmountCoins} coins</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Status</p>
                        <span className={`text-xs font-bold px-2 py-1 rounded ${
                          proposal.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          proposal.status === 'accepted' ? 'bg-green-100 text-green-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {proposal.status.charAt(0).toUpperCase() + proposal.status.slice(1)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Link href={`/proposals/${proposal.id}`} className="w-full">
                      <Button size="sm" variant="outline" className="w-full">
                        <MessageSquare className="w-4 h-4 mr-2" />
                        View
                      </Button>
                    </Link>
                    {proposal.status === 'pending' && (
                      <>
                        <Button 
                          size="sm" 
                          className="w-full bg-green-600 hover:bg-green-700"
                          onClick={() => handleAcceptProposal(proposal.id)}
                          disabled={acceptingId === proposal.id}
                        >
                          {acceptingId === proposal.id ? (
                            <>
                              <Loader className="w-4 h-4 mr-2 animate-spin" />
                              Accepting...
                            </>
                          ) : (
                            <>
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Accept
                            </>
                          )}
                        </Button>
                        <Button 
                          size="sm" 
                          variant="destructive" 
                          className="w-full"
                          onClick={() => handleRejectProposal(proposal.id)}
                          disabled={rejectingId === proposal.id}
                        >
                          {rejectingId === proposal.id ? (
                            <>
                              <Loader className="w-4 h-4 mr-2 animate-spin" />
                              Rejecting...
                            </>
                          ) : (
                            <>
                              <XCircle className="w-4 h-4 mr-2" />
                              Reject
                            </>
                          )}
                        </Button>
                      </>
                    )}
                  </div>
                </div>
                {actionError && (
                  <p className="text-sm text-destructive mt-3">{actionError}</p>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
