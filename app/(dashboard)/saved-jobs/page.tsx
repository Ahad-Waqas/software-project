'use client';

import Link from 'next/link';
import { useJobs } from '@/lib/contexts/jobs-context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Briefcase,
  Heart,
  DollarSign,
  Clock,
  ChevronRight,
  ArrowLeft,
} from 'lucide-react';

export default function SavedJobsPage() {
  const { jobs, savedJobs, isSaved, unsaveJob } = useJobs();

  const saved = jobs.filter(job => savedJobs.includes(job.id));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <Link href="/jobs" className="flex items-center gap-2 text-primary hover:underline font-medium mb-4">
          <ArrowLeft className="w-5 h-5" />
          Back to Jobs
        </Link>
        <h1 className="text-3xl font-bold text-foreground">Saved Jobs</h1>
        <p className="text-muted-foreground mt-2">Jobs you&apos;ve bookmarked for later</p>
      </div>

      {/* Saved Jobs List */}
      <div className="space-y-4">
        {saved.length === 0 ? (
          <Card className="p-12 text-center">
            <Briefcase className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No saved jobs yet</h3>
            <p className="text-muted-foreground mb-6">Save jobs from the job listing to view them here</p>
            <Link href="/jobs">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                Browse Jobs
              </Button>
            </Link>
          </Card>
        ) : (
          saved.map(job => (
            <Link key={job.id} href={`/jobs/${job.id}`}>
              <Card className="p-6 hover:border-primary transition-all cursor-pointer group">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    {/* Title and Category */}
                    <div className="mb-3">
                      <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                        {job.title}
                      </h3>
                      <p className="text-sm text-primary font-medium mt-1">{job.category}</p>
                    </div>

                    {/* Description */}
                    <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                      {job.description}
                    </p>

                    {/* Skills */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {job.skills.slice(0, 3).map(skill => (
                        <span
                          key={skill}
                          className="px-2 py-1 text-xs bg-primary/10 text-primary rounded"
                        >
                          {skill}
                        </span>
                      ))}
                      {job.skills.length > 3 && (
                        <span className="px-2 py-1 text-xs text-muted-foreground">
                          +{job.skills.length - 3} more
                        </span>
                      )}
                    </div>

                    {/* Meta Info */}
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <DollarSign className="w-4 h-4" />
                        <span className="font-semibold text-foreground">${job.budget}</span>
                        <span className="text-xs">({job.budgetType})</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>{job.duration}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="capitalize px-2 py-0.5 bg-primary/10 text-primary rounded text-xs font-medium">
                          {job.level}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col items-end gap-3">
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        unsaveJob(job.id);
                      }}
                      className="p-2 rounded-lg hover:bg-muted transition-colors"
                    >
                      <Heart className="w-5 h-5 fill-destructive text-destructive" />
                    </button>
                    <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                </div>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
