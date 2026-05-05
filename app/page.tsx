'use client';

import { useAuth } from '@/lib/contexts/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Briefcase, Users, Zap, ArrowRight } from 'lucide-react';

export default function Home() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (isAuthenticated) {
        router.push('/dashboard');
      }
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return null;
  }

  return (
    <div className="bg-background text-foreground min-h-screen">
      {/* Navigation */}
      <nav className="border-b border-border">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary">
              <span className="font-bold text-primary-foreground text-lg">SB</span>
            </div>
            <span className="font-bold text-xl">Skill Bridge</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/sign-in" className="text-foreground hover:text-primary transition-colors">
              Sign In
            </Link>
            <Link href="/sign-up">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-20 md:py-32">
        <div className="text-center space-y-8">
          <div>
            <h1 className="text-4xl md:text-6xl font-bold mb-4 text-balance">
              Connect Skills with Opportunities
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
              Skill Bridge is the trusted platform where freelancers showcase their expertise and companies find their perfect match.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/sign-up">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90 h-12 px-8 text-base">
                Start as Freelancer
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/sign-up">
              <Button variant="outline" className="h-12 px-8 text-base">
                Post a Job
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto py-8">
            <div className="text-center p-4">
              <p className="text-2xl font-bold text-primary">10K+</p>
              <p className="text-sm text-muted-foreground">Freelancers</p>
            </div>
            <div className="text-center p-4">
              <p className="text-2xl font-bold text-primary">5K+</p>
              <p className="text-sm text-muted-foreground">Jobs Posted</p>
            </div>
            <div className="text-center p-4">
              <p className="text-2xl font-bold text-primary">$2M+</p>
              <p className="text-sm text-muted-foreground">Paid Out</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-secondary/20 py-20">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Choose Skill Bridge?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Everything you need to succeed on one platform
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-card p-8 rounded-xl border border-border">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-4">
                <Briefcase className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-bold mb-2">Easy Job Discovery</h3>
              <p className="text-muted-foreground">
                Browse thousands of projects and find the perfect opportunity that matches your skills and budget.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-card p-8 rounded-xl border border-border">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-4">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-bold mb-2">Trusted Community</h3>
              <p className="text-muted-foreground">
                Work with verified professionals. Verified reviews and ratings help you make confident hiring decisions.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-card p-8 rounded-xl border border-border">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-4">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-bold mb-2">Secure Payments</h3>
              <p className="text-muted-foreground">
                Safe, secure transactions with milestone-based payments and dispute resolution support.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-20">
        <div className="bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-2xl p-12 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
            Join thousands of freelancers and companies building great projects on Skill Bridge.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/sign-up">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90 h-12 px-8">
                Start Now
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-background/50 py-8">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary">
                <span className="font-bold text-primary-foreground text-sm">SB</span>
              </div>
              <span className="font-semibold">Skill Bridge</span>
            </div>
            <p className="text-muted-foreground text-sm">
              © 2024 Skill Bridge. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
