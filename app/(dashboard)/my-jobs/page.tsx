'use client';

import { useAuth } from '@/lib/contexts/auth-context';
import { useJobs } from '@/lib/contexts/jobs-context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Briefcase, Plus, Coins, Users, Eye, MoreVertical, ArrowRight } from 'lucide-react';

export default function MyJobsPage() {
  const { user } = useAuth();
  const { getJobsByPoster, getProposalsByJob } = useJobs();

  if (user?.role !== 'job-poster') {
    return (
      <div className="space-y-8">
        <h1 className="text-3xl font-bold text-foreground">My Jobs</h1>
        <Card className="p-12 text-center">
          <Briefcase className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-semibold text-foreground mb-2">This page is for job posters only</h3>
        </Card>
      </div>
    );
  }

  const myJobs = getJobsByPoster(user.id);

  const openJobs = myJobs.filter(j => j.status === 'open');
  const inProgressJobs = myJobs.filter(j => j.status === 'in-progress');
  const completedJobs = myJobs.filter(j => j.status === 'completed');

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">My Jobs</h1>
          <p className="text-muted-foreground mt-2">Manage your projects and hire freelancers</p>
        </div>
        <Link href="/post-job">
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Plus className="w-4 h-4 mr-2" />
            Post New Job
          </Button>
        </Link>
      </div>

      {/* Stats */}
      {myJobs.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4">
            <p className="text-muted-foreground text-sm mb-1">Total Jobs</p>
            <p className="text-2xl font-bold text-foreground">{myJobs.length}</p>
          </Card>
          <Card className="p-4">
            <p className="text-muted-foreground text-sm mb-1">Open</p>
            <p className="text-2xl font-bold text-foreground">{openJobs.length}</p>
          </Card>
          <Card className="p-4">
            <p className="text-muted-foreground text-sm mb-1">In Progress</p>
            <p className="text-2xl font-bold text-foreground">{inProgressJobs.length}</p>
          </Card>
          <Card className="p-4">
            <p className="text-muted-foreground text-sm mb-1">Completed</p>
            <p className="text-2xl font-bold text-foreground">{completedJobs.length}</p>
          </Card>
        </div>
      )}

      {/* Jobs List */}
      {myJobs.length === 0 ? (
        <Card className="p-12 text-center">
          <Briefcase className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No jobs posted yet</h3>
          <p className="text-muted-foreground mb-6">Start hiring by posting your first job</p>
          <Link href="/post-job">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
              Post Your First Job
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-4">
          {myJobs.map(job => {
            const proposalCount = getProposalsByJob(job.id).length;
            
            return (
              <Link key={job.id} href={`/jobs/${job.id}`}>
                <Card className="p-6 hover:border-primary transition-all cursor-pointer group">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      {/* Title and Status */}
                      <div className="mb-3 flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                            {job.title}
                          </h3>
                          <p className="text-sm text-primary font-medium mt-1">{job.category}</p>
                        </div>
                        <div className="px-3 py-1 bg-primary/20 text-primary text-xs font-medium rounded capitalize whitespace-nowrap">
                          {job.status}
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-muted-foreground text-sm mb-4 line-clamp-1">
                        {job.description}
                      </p>

                      {/* Meta Info */}
                      <div className="flex flex-wrap gap-6 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Coins className="w-4 h-4" />
                          <span className="font-semibold text-foreground">{job.budgetCoins || 0} coins</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4" />
                          <span className="font-semibold text-foreground">{proposalCount} proposal{proposalCount !== 1 ? 's' : ''}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Eye className="w-4 h-4" />
                          <span>{job.views || 0} views</span>
                        </div>

                        <div className="text-xs">
                          Posted {new Date(job.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col items-end gap-3">
                      <button
                        onClick={(e) => e.preventDefault()}
                        className="p-2 rounded-lg hover:bg-muted transition-colors"
                      >
                        <MoreVertical className="w-5 h-5 text-muted-foreground" />
                      </button>
                      {proposalCount > 0 && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.preventDefault();
                          }}
                        >
                          View Proposals
                          <ArrowRight className="w-3 h-3 ml-1" />
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
