'use client';

import { useEffect } from 'react';
import { useModerator } from '@/lib/contexts/moderator-context';
import { useJobs } from '@/lib/contexts/jobs-context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Coins, CheckCircle, XCircle, Flag } from 'lucide-react';

export default function ModeratorJobsPage() {
  const { flaggedJobs, getStats } = useModerator();
  const { jobs, deleteJob } = useJobs();

  useEffect(() => {
    getStats();
  }, [getStats]);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Job Moderation</h1>
        <p className="text-muted-foreground">Review and moderate job postings</p>
      </div>

      {/* Tabs */}
      <Card className="p-4">
        <div className="flex gap-4 border-b border-border">
          <button className="px-4 py-2 border-b-2 border-primary font-medium text-foreground">
            Flagged ({flaggedJobs.length})
          </button>
          <button className="px-4 py-2 border-b-2 border-transparent text-muted-foreground hover:text-foreground">
            Pending Review ({jobs.filter(j => j.status === 'open').length})
          </button>
        </div>
      </Card>

      {/* Flagged Jobs */}
      <div className="space-y-4">
        {flaggedJobs.length === 0 ? (
          <Card className="p-8 text-center">
            <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
            <p className="text-lg font-semibold text-foreground">No flagged jobs</p>
            <p className="text-muted-foreground">All jobs are compliant</p>
          </Card>
        ) : (
          flaggedJobs.map(job => (
            <Card key={job.id} className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-foreground mb-1">{job.title}</h3>
                  <p className="text-muted-foreground text-sm mb-3">{job.description.substring(0, 100)}...</p>
                  <div className="flex flex-wrap gap-2">
                    <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                      {job.category}
                    </span>
                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded flex items-center gap-1">
                      <Coins className="w-3 h-3" />
                      {job.budgetCoins} coins
                    </span>
                    <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded capitalize">
                      {job.level}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-border">
                <Button className="bg-green-600 hover:bg-green-700">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Approve
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => deleteJob(job.id)}
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Reject
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
