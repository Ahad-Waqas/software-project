'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { useAuth } from '@/lib/contexts/auth-context';
import { AlertCircle, CheckCircle, Loader, Lock, Shield, Mail } from 'lucide-react';

export default function SignUpPage() {
  const router = useRouter();
  const { signup, isLoading } = useAuth();
  const [step, setStep] = useState<'role' | 'details' | 'kyc' | 'otp' | 'complete'>('role');
  const [role, setRole] = useState<'freelancer' | 'job-poster' | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [kycData, setKycData] = useState({
    documentType: 'passport',
    documentNumber: '',
  });
  const [kycVerifying, setKycVerifying] = useState(false);
  const [kycComplete, setKycComplete] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  const handleRoleSelect = (selectedRole: 'freelancer' | 'job-poster') => {
    setRole(selectedRole);
    setStep('details');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.name || !formData.email || !formData.phone || !formData.password) {
      setError('Please fill in all fields');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setStep('kyc');
  };

  const handleKycSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!kycData.documentNumber) {
      setError('Please enter document number');
      return;
    }

    setKycVerifying(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      setKycComplete(true);
      
      setTimeout(() => {
        setStep('otp');
      }, 1500);
    } finally {
      setKycVerifying(false);
    }
  };

  const handleSendOtp = async () => {
    setError('');
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setOtpSent(true);
    } finally {
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!otp || otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    try {
      await signup({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        role: role as 'freelancer' | 'job-poster',
      });
      setStep('complete');
      
      setTimeout(() => {
        // Redirect based on role
        if (role === 'job-poster') {
          router.push('/dashboard');
        } else {
          router.push('/dashboard');
        }
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign up failed');
    }
  };

  if (step === 'role') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 to-background p-4">
        <div className="w-full max-w-2xl">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary mb-4">
              <span className="text-lg font-bold text-primary-foreground">SB</span>
            </div>
            <h1 className="text-3xl font-bold text-foreground">Join Skill Bridge</h1>
            <p className="text-muted-foreground mt-2">Select your account type to get started</p>
          </div>

          {/* Role Selection */}
          <div className="grid grid-cols-2 gap-6">
            {/* Freelancer Card */}
            <button
              onClick={() => handleRoleSelect('freelancer')}
              className="group relative overflow-hidden rounded-2xl border-2 border-border p-8 text-left hover:border-primary transition-all"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative z-10">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-4">
                  <span className="text-xl">💼</span>
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">Freelancer</h3>
                <p className="text-muted-foreground text-sm mb-4">
                  Browse and apply for projects, earn money from your skills
                </p>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li>✓ Find job opportunities</li>
                  <li>✓ Submit proposals</li>
                  <li>✓ Build your portfolio</li>
                  <li>✓ Get paid for your work</li>
                </ul>
              </div>
            </button>

            {/* Job Poster Card */}
            <button
              onClick={() => handleRoleSelect('job-poster')}
              className="group relative overflow-hidden rounded-2xl border-2 border-border p-8 text-left hover:border-primary transition-all"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative z-10">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-4">
                  <span className="text-xl">🚀</span>
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">Job Poster</h3>
                <p className="text-muted-foreground text-sm mb-4">
                  Post projects and hire skilled professionals for your business
                </p>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li>✓ Post projects</li>
                  <li>✓ Hire freelancers</li>
                  <li>✓ Manage projects</li>
                  <li>✓ Secure payments</li>
                </ul>
              </div>
            </button>
          </div>

          {/* Footer */}
          <p className="text-center text-muted-foreground text-sm mt-8">
            Already have an account?{' '}
            <Link href="/sign-in" className="text-primary hover:underline font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    );
  }

  if (step === 'kyc') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 to-background p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary mb-4">
              <span className="text-lg font-bold text-primary-foreground">SB</span>
            </div>
            <h1 className="text-3xl font-bold text-foreground">Identity Verification</h1>
            <p className="text-muted-foreground mt-2">We need to verify your identity to proceed</p>
          </div>

          <Card className="p-6">
            {!kycComplete ? (
              <form onSubmit={handleKycSubmit} className="space-y-4">
                {error && (
                  <div className="flex gap-3 p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-sm">
                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Document Type</label>
                  <select
                    value={kycData.documentType}
                    onChange={(e) => setKycData({...kycData, documentType: e.target.value})}
                    className="w-full px-3 py-2 border border-input rounded-lg bg-background text-foreground"
                  >
                    <option value="passport">Passport</option>
                    <option value="drivers-license">Driver's License</option>
                    <option value="national-id">National ID</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Document Number</label>
                  <Input
                    type="text"
                    placeholder="Enter your document number"
                    value={kycData.documentNumber}
                    onChange={(e) => setKycData({...kycData, documentNumber: e.target.value})}
                    required
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  disabled={kycVerifying}
                >
                  {kycVerifying ? (
                    <><Loader className="w-4 h-4 mr-2 animate-spin" />Verifying...</>
                  ) : (
                    <>
                      <Shield className="w-4 h-4 mr-2" />
                      Start Verification
                    </>
                  )}
                </Button>
              </form>
            ) : (
              <div className="text-center space-y-4">
                <div className="flex justify-center mb-4">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100">
                    <CheckCircle className="w-8 h-8 text-green-600" />
                  </div>
                </div>
                <h2 className="text-xl font-bold text-foreground">Verification Complete!</h2>
                <p className="text-muted-foreground">Your identity has been successfully verified.</p>
                <p className="text-sm text-muted-foreground">Proceeding to OTP verification...</p>
              </div>
            )}
          </Card>
        </div>
      </div>
    );
  }

  if (step === 'otp') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 to-background p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary mb-4">
              <span className="text-lg font-bold text-primary-foreground">SB</span>
            </div>
            <h1 className="text-3xl font-bold text-foreground">Verify Your Phone</h1>
            <p className="text-muted-foreground mt-2">Enter the OTP sent to {formData.phone}</p>
          </div>

          <Card className="p-6">
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              {error && (
                <div className="flex gap-3 p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-sm">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">OTP Code</label>
                <Input
                  type="text"
                  placeholder="000000"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.slice(0, 6))}
                  maxLength={6}
                  className="text-center text-2xl tracking-widest"
                  required
                />
              </div>

              {!otpSent ? (
                <Button
                  type="button"
                  onClick={handleSendOtp}
                  variant="outline"
                  className="w-full"
                >
                  <Mail className="w-4 h-4 mr-2" />
                  Send OTP
                </Button>
              ) : (
                <p className="text-center text-sm text-muted-foreground">OTP sent successfully</p>
              )}

              <Button
                type="submit"
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                disabled={!otpSent || !otp}
              >
                <Lock className="w-4 h-4 mr-2" />
                Verify & Create Account
              </Button>
            </form>
          </Card>
        </div>
      </div>
    );
  }

  if (step === 'complete') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 to-background p-4">
        <div className="w-full max-w-md text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mb-6">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Welcome to Skill Bridge!</h1>
          <p className="text-muted-foreground mb-6">Your account has been created successfully.</p>
          <p className="text-sm text-muted-foreground">Redirecting to dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 to-background p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary mb-4">
            <span className="text-lg font-bold text-primary-foreground">SB</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground">Complete Your Profile</h1>
          <p className="text-muted-foreground mt-2">As a {role === 'freelancer' ? 'Freelancer' : 'Job Poster'}</p>
        </div>

        {/* Sign Up Form */}
        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex gap-3 p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="name" className="block text-sm font-medium text-foreground mb-2">
                Full Name
              </label>
              <Input
                id="name"
                type="text"
                placeholder="John Doe"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full"
                required
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-foreground mb-2">
                Email Address
              </label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full"
                required
              />
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-foreground mb-2">
                Phone Number
              </label>
              <Input
                id="phone"
                type="tel"
                placeholder="+1 (555) 123-4567"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className="w-full"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-foreground mb-2">
                Password
              </label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                className="w-full"
                required
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-foreground mb-2">
                Confirm Password
              </label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                className="w-full"
                required
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
              disabled={isLoading}
            >
              {isLoading ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>
        </Card>

        {/* Back Button */}
        <div className="text-center mt-4">
          <button
            onClick={() => setStep('role')}
            className="text-primary hover:underline text-sm font-medium"
          >
            ← Change role
          </button>
        </div>

        {/* Footer */}
        <p className="text-center text-muted-foreground text-sm mt-6">
          Already have an account?{' '}
          <Link href="/sign-in" className="text-primary hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
