'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useJobs } from '@/lib/contexts/jobs-context';
import { useAuth } from '@/lib/contexts/auth-context';
import { useReports } from '@/lib/contexts/reports-context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Briefcase,
  MapPin,
  Clock,
  Coins,
  Heart,
  Search,
  ChevronRight,
  Flag,
} from 'lucide-react';

export default function JobsPage() {
  const { jobs, isSaved, saveJob, unsaveJob } = useJobs();
  const { user } = useAuth();
  const { createReport } = useReports();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [reportJobId, setReportJobId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState('');

  const categories = ['All', ...new Set(jobs.map(job => job.category))];
  const levels = ['All', 'entry', 'intermediate', 'expert'];

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         job.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || job.category === selectedCategory;
    const matchesLevel = selectedLevel === 'All' || job.level === selectedLevel;
    
    return matchesSearch && matchesCategory && matchesLevel;
  });

  const handleSaveJob = (jobId: string) => {
    if (isSaved(jobId)) {
      unsaveJob(jobId);
    } else {
      saveJob(jobId);
    }
  };

  const handleSubmitReport = () => {
    if (!reportJobId || !reportReason.trim()) return;
    createReport({
      type: 'job',
      title: 'Job reported by user',
      description: `Job ID: ${reportJobId}`,
      reason: reportReason.trim(),
      severity: 'medium',
      reportedBy: user?.id,
      queue: 'moderator',
    });
    setReportReason('');
    setReportJobId(null);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Browse Jobs</h1>
        <p className="text-muted-foreground mt-2">Find projects that match your skills</p>
      </div>

      {/* Search and Filters */}
      <div className="space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search jobs by title or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-12"
          />
        </div>

        {/* Filter Tabs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="text-sm font-medium text-foreground block mb-2">Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 bg-card border border-border rounded-lg text-foreground"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-foreground block mb-2">Level</label>
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="w-full px-3 py-2 bg-card border border-border rounded-lg text-foreground"
            >
              {levels.map(level => (
                <option key={level} value={level}>{level === 'All' ? level : level.charAt(0).toUpperCase() + level.slice(1)}</option>
              ))}
            </select>
          </div>

          <div className="col-span-2 lg:col-span-2 flex items-end">
            <div className="text-sm text-muted-foreground">
              Showing {filteredJobs.length} of {jobs.length} jobs
            </div>
          </div>
        </div>
      </div>

      {/* Jobs List */}
      <div className="space-y-4">
        {filteredJobs.length === 0 ? (
          <Card className="p-12 text-center">
            <Briefcase className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No jobs found</h3>
            <p className="text-muted-foreground">Try adjusting your search or filters</p>
          </Card>
        ) : (
          filteredJobs.map(job => (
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
                        <Coins className="w-4 h-4" />
                        <span className="font-semibold text-foreground">{job.budgetCoins || 0}</span>
                        <span className="text-xs">coins ({job.budgetType})</span>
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
                        handleSaveJob(job.id);
                      }}
                      className="p-2 rounded-lg hover:bg-muted transition-colors"
                    >
                      <Heart
                        className={`w-5 h-5 ${
                          isSaved(job.id)
                            ? 'fill-destructive text-destructive'
                            : 'text-muted-foreground hover:text-destructive'
                        }`}
                      />
                    </button>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        setReportJobId(job.id);
                      }}
                      className="p-2 rounded-lg hover:bg-muted transition-colors"
                    >
                      <Flag className="w-5 h-5 text-muted-foreground hover:text-destructive" />
                    </button>
                    <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                </div>
              </Card>
            </Link>
          ))
        )}
      </div>
      {reportJobId && (
        <Card className="p-4 border-destructive/30">
          <p className="font-semibold text-foreground mb-2">Report job</p>
          <Textarea
            placeholder="Enter report reason..."
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            className="mb-3"
          />
          <div className="flex gap-2">
            <Button onClick={handleSubmitReport} disabled={!reportReason.trim()}>
              Submit Report
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setReportJobId(null);
                setReportReason('');
              }}
            >
              Cancel
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
