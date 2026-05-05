'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';
import { useJobs } from '@/lib/contexts/jobs-context';
import { useAuth } from '@/lib/contexts/auth-context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, AlertCircle } from 'lucide-react';

export default function ProposalPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { getJobById, submitProposal } = useJobs();
  const job = getJobById(id as string);

  const [formData, setFormData] = useState({
    bidAmount: '',
    estimatedDuration: '',
    timeline: '',
    coverLetter: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!job) {
    return (
      <div className="space-y-8">
        <Link href="/jobs" className="flex items-center gap-2 text-primary hover:underline">
          <ArrowLeft className="w-5 h-5" />
          Back to Jobs
        </Link>
        <Card className="p-12 text-center">
          <h3 className="text-lg font-semibold text-foreground">Job not found</h3>
        </Card>
      </div>
    );
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.bidAmount || !formData.estimatedDuration || !formData.timeline || !formData.coverLetter) {
      setError('Please fill in all fields');
      return;
    }

    if (isNaN(Number(formData.bidAmount)) || Number(formData.bidAmount) <= 0) {
      setError('Please enter a valid bid amount');
      return;
    }

    setIsSubmitting(true);
    try {
      // Simulate submission delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      submitProposal(job.id, {
        jobId: job.id,
        freelancerId: user?.id || '',
        bidAmountCoins: Number(formData.bidAmount),
        proposalFeeCoins: 10,
        coverLetter: formData.coverLetter,
        estimatedDuration: formData.estimatedDuration,
        timeline: formData.timeline,
        status: 'pending',
      });

      // Redirect to proposals page
      router.push('/proposals');
    } catch (err) {
      setError('Failed to submit proposal');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Back Button */}
      <Link href={`/jobs/${job.id}`} className="flex items-center gap-2 text-primary hover:underline font-medium">
        <ArrowLeft className="w-5 h-5" />
        Back to Job
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <Card className="p-8 lg:col-span-2 space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Submit Your Proposal</h1>
            <p className="text-muted-foreground">Make your pitch stand out and land the job</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="flex gap-3 p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Bid Amount */}
            <div>
              <label htmlFor="bidAmount" className="block text-sm font-medium text-foreground mb-2">
                Your Bid Amount (Coins)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-foreground">C</span>
                <Input
                  id="bidAmount"
                  type="number"
                  placeholder="0"
                  name="bidAmount"
                  value={formData.bidAmount}
                  onChange={handleInputChange}
                  className="pl-7"
                  step="1"
                  min="1"
                  required
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Job budget: {job.budgetCoins} coins
              </p>
            </div>

            {/* Estimated Duration */}
            <div>
              <label htmlFor="estimatedDuration" className="block text-sm font-medium text-foreground mb-2">
                Estimated Duration
              </label>
              <Input
                id="estimatedDuration"
                type="text"
                placeholder="e.g., 2 weeks, 30 days"
                name="estimatedDuration"
                value={formData.estimatedDuration}
                onChange={handleInputChange}
                required
              />
            </div>

            {/* Timeline */}
            <div>
              <label htmlFor="timeline" className="block text-sm font-medium text-foreground mb-2">
                Timeline / Availability
              </label>
              <Input
                id="timeline"
                type="text"
                placeholder="e.g., Can start immediately, Available from next week"
                name="timeline"
                value={formData.timeline}
                onChange={handleInputChange}
                required
              />
            </div>

            {/* Cover Letter */}
            <div>
              <label htmlFor="coverLetter" className="block text-sm font-medium text-foreground mb-2">
                Cover Letter
              </label>
              <textarea
                id="coverLetter"
                placeholder="Tell the client why you're the perfect fit for this job. Highlight relevant experience, skills, and your approach to the project."
                name="coverLetter"
                value={formData.coverLetter}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                rows={8}
                required
              />
              <p className="text-xs text-muted-foreground mt-1">
                {formData.coverLetter.length} / 5000 characters
              </p>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-12"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Proposal'}
            </Button>
          </form>
        </Card>

        {/* Job Summary */}
        <Card className="p-6 h-fit sticky top-24">
          <h2 className="font-bold text-foreground mb-4">Job Summary</h2>
          <div className="space-y-4 text-sm">
            <div>
              <p className="text-muted-foreground text-xs mb-1">Job Title</p>
              <p className="font-medium text-foreground">{job.title}</p>
            </div>

            <div>
              <p className="text-muted-foreground text-xs mb-1">Budget</p>
              <p className="font-medium text-foreground">{job.budgetCoins} coins</p>
            </div>

            <div>
              <p className="text-muted-foreground text-xs mb-1">Duration</p>
              <p className="font-medium text-foreground">{job.duration}</p>
            </div>

            <div>
              <p className="text-muted-foreground text-xs mb-1">Required Skills</p>
              <div className="flex flex-wrap gap-2 mt-2">
                {job.skills.slice(0, 4).map(skill => (
                  <span key={skill} className="px-2 py-1 text-xs bg-primary/10 text-primary rounded">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <hr className="my-4 border-border" />

            <div className="text-xs text-muted-foreground">
              <p>Submit a strong proposal with your best pitch. You can edit your proposal until the client reviews it.</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
