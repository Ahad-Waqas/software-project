'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/contexts/auth-context';
import { useJobs } from '@/lib/contexts/jobs-context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertCircle } from 'lucide-react';

const categories = [
  'Web Development',
  'Mobile App Development',
  'Design',
  'Writing',
  'Marketing',
  'Data Analysis',
  'Other',
];

const skills = [
  'React',
  'Node.js',
  'Python',
  'JavaScript',
  'TypeScript',
  'Vue.js',
  'Angular',
  'MongoDB',
  'PostgreSQL',
  'AWS',
  'Docker',
  'REST API',
  'Figma',
  'UI Design',
  'UX Design',
  'SEO',
  'Content Writing',
  'Social Media',
];

export default function PostJobPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { createJob } = useJobs();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Web Development',
    budget: '',
    budgetType: 'fixed' as 'fixed' | 'hourly',
    duration: '',
    level: 'intermediate' as 'entry' | 'intermediate' | 'expert',
    selectedSkills: [] as string[],
  });

  if (user?.role !== 'job-poster') {
    return (
      <div className="space-y-8">
        <h1 className="text-3xl font-bold text-foreground">Post a Job</h1>
        <Card className="p-12 text-center">
          <h3 className="text-lg font-semibold text-foreground mb-2">
            This feature is for job posters only
          </h3>
          <p className="text-muted-foreground">
            Create an account as a job poster to post jobs.
          </p>
        </Card>
      </div>
    );
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSkillToggle = (skill: string) => {
    setFormData(prev => ({
      ...prev,
      selectedSkills: prev.selectedSkills.includes(skill)
        ? prev.selectedSkills.filter(s => s !== skill)
        : [...prev.selectedSkills, skill],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.title || !formData.description || !formData.budget) {
      setError('Please fill in all required fields');
      return;
    }

    if (formData.selectedSkills.length === 0) {
      setError('Please select at least one skill');
      return;
    }

    setIsSubmitting(true);
    try {
      createJob({
        title: formData.title.trim(),
        description: formData.description.trim(),
        category: formData.category,
        budgetCoins: Number(formData.budget),
        budgetType: formData.budgetType,
        duration: formData.duration.trim(),
        level: formData.level,
        skills: formData.selectedSkills,
        status: 'open',
        posterUserId: user?.id || '',
      });

      router.push('/my-jobs');
    } catch (err) {
      setError('Failed to post job');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Post a Job</h1>
        <p className="text-muted-foreground mt-2">
          Describe your project and find the perfect freelancer
        </p>
      </div>

      <Card className="p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="flex gap-3 p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Job Title */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Job Title *
            </label>
            <Input
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="e.g., Build a React E-commerce Website"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Job Description *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Describe your project in detail..."
              rows={8}
              className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>

          {/* Category and Budget */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Category *
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Budget Type *
              </label>
              <select
                name="budgetType"
                value={formData.budgetType}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="fixed">Fixed Price</option>
                <option value="hourly">Hourly Rate</option>
              </select>
            </div>
          </div>

          {/* Budget and Duration */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Budget (Coins) *
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-foreground">🪙</span>
                <Input
                  name="budget"
                  type="number"
                  value={formData.budget}
                  onChange={handleInputChange}
                  placeholder="0"
                  className="pl-7"
                  step="1"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Estimated Duration *
              </label>
              <Input
                name="duration"
                value={formData.duration}
                onChange={handleInputChange}
                placeholder="e.g., 2-4 weeks"
                required
              />
            </div>
          </div>

          {/* Experience Level */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Experience Level Required *
            </label>
            <div className="flex gap-3">
              {(['entry', 'intermediate', 'expert'] as const).map(level => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, level }))}
                  className={`flex-1 px-4 py-2 rounded-lg border-2 transition-all capitalize font-medium ${
                    formData.level === level
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border text-foreground hover:border-primary'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          {/* Skills */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-3">
              Required Skills * (Select at least 1)
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {skills.map(skill => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => handleSkillToggle(skill)}
                  className={`px-3 py-2 rounded-lg border transition-all text-sm font-medium ${
                    formData.selectedSkills.includes(skill)
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border text-foreground hover:border-primary'
                  }`}
                >
                  {skill}
                </button>
              ))}
            </div>
            {formData.selectedSkills.length > 0 && (
              <p className="text-xs text-muted-foreground mt-2">
                Selected: {formData.selectedSkills.join(', ')}
              </p>
            )}
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 h-12"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Posting...' : 'Post Job'}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="flex-1 h-12"
              onClick={() => router.back()}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
