'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/contexts/auth-context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Star,
  Award,
  AlertCircle,
  CheckCircle,
  Upload,
} from 'lucide-react';

export default function ProfilePage() {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
    skills: user?.skills?.join(', ') || '',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    // In a real app, save to backend
    setIsEditing(false);
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Profile</h1>
        <p className="text-muted-foreground mt-2">Manage your account settings</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <Card className="p-8 lg:col-span-2">
          {/* Profile Header */}
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-start gap-4">
              <img
                src={user.profileImage || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`}
                alt={user.name}
                className="w-24 h-24 rounded-lg border-2 border-border"
              />
              <div>
                <h2 className="text-2xl font-bold text-foreground">{user.name}</h2>
                <p className="text-muted-foreground capitalize">{user.role.replace('-', ' ')}</p>
                {user.rating && (
                  <div className="flex items-center gap-1 mt-2">
                    <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                    <span className="font-semibold text-foreground">{user.rating}</span>
                  </div>
                )}
              </div>
            </div>

            <button className="p-2 rounded-lg hover:bg-muted transition-colors">
              <Upload className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>

          {/* Edit Toggle */}
          <div className="flex justify-end mb-6">
            <Button
              variant={isEditing ? 'default' : 'outline'}
              onClick={() => setIsEditing(!isEditing)}
            >
              {isEditing ? 'Cancel' : 'Edit Profile'}
            </Button>
          </div>

          {/* Form */}
          <div className="space-y-6">
            {/* Basic Info */}
            <div>
              <h3 className="text-lg font-bold text-foreground mb-4">Basic Information</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Name</label>
                  <Input
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Email</label>
                  <Input
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="disabled:opacity-60"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Phone</label>
                  <Input
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className="disabled:opacity-60"
                  />
                </div>
              </div>
            </div>

            {/* Bio */}
            <div>
              <h3 className="text-lg font-bold text-foreground mb-4">Bio</h3>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleInputChange}
                disabled={!isEditing}
                className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
                rows={4}
                placeholder="Tell us about yourself..."
              />
            </div>

            {/* Skills (Freelancer only) */}
            {user.role === 'freelancer' && (
              <div>
                <h3 className="text-lg font-bold text-foreground mb-4">Skills</h3>
                <Input
                  name="skills"
                  value={formData.skills}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  className="disabled:opacity-60"
                  placeholder="React, Node.js, TypeScript... (comma separated)"
                />
              </div>
            )}

            {/* Verification Status */}
            <div className="p-4 bg-secondary/50 rounded-lg">
              <div className="flex items-start gap-3">
                {user.kycVerified ? (
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-medium text-foreground">
                    {user.kycVerified ? 'Identity Verified' : 'Identity Not Verified'}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {user.kycVerified
                      ? 'Your identity has been successfully verified.'
                      : 'Verify your identity to unlock more features and build trust.'}
                  </p>
                </div>
              </div>
            </div>

            {isEditing && (
              <Button
                onClick={handleSave}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
              >
                Save Changes
              </Button>
            )}
          </div>
        </Card>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Stats */}
          {user.role === 'freelancer' && (
            <Card className="p-6">
              <h3 className="font-bold text-foreground mb-4">Stats</h3>
              <div className="space-y-4">
                {user.totalEarnings !== undefined && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Total Earnings</p>
                    <p className="text-2xl font-bold text-foreground">${user.totalEarnings}</p>
                  </div>
                )}
                {user.rating && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Rating</p>
                    <p className="text-2xl font-bold text-foreground flex items-center gap-2">
                      {user.rating}
                      <Star className="w-5 h-5 fill-yellow-500 text-yellow-500" />
                    </p>
                  </div>
                )}
              </div>
            </Card>
          )}

          {/* Verification Card */}
          {!user.kycVerified && (
            <Card className="p-6 border-yellow-500/20 bg-yellow-500/5">
              <h3 className="font-bold text-foreground mb-2 flex items-center gap-2">
                <Award className="w-5 h-5 text-yellow-600" />
                Verify Identity
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                Increase your credibility and unlock exclusive opportunities.
              </p>
              <Button variant="outline" className="w-full text-sm">
                Start Verification
              </Button>
            </Card>
          )}

          {/* Quick Links */}
          <Card className="p-6">
            <h3 className="font-bold text-foreground mb-4">Quick Links</h3>
            <div className="space-y-2">
              <button className="w-full text-left text-sm text-primary hover:underline font-medium">
                Change Password
              </button>
              <button className="w-full text-left text-sm text-primary hover:underline font-medium">
                Privacy Settings
              </button>
              <button className="w-full text-left text-sm text-primary hover:underline font-medium">
                Notifications
              </button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
