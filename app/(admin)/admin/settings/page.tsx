'use client';

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Settings2, Save, Bell } from 'lucide-react';
import {
  defaultPlatformSettings,
  mergePlatformSettings,
  PLATFORM_SETTINGS_STORAGE_KEY,
} from '@/lib/platform-settings';

export default function AdminSettings() {
  const [settings, setSettings] = useState(defaultPlatformSettings);

  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(PLATFORM_SETTINGS_STORAGE_KEY);
    if (!stored) return;

    try {
      const parsed = JSON.parse(stored);
      setSettings(mergePlatformSettings(parsed));
    } catch (_error) {}
  }, []);

  const handleSettingChange = (key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [key]: value,
    }));
    setSaved(false);
  };

  const handleSave = () => {
    localStorage.setItem(PLATFORM_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground mb-2">Platform Settings</h1>
        <p className="text-muted-foreground">Configure platform-wide settings and preferences</p>
      </div>

      {/* General Settings */}
      <Card className="p-6 mb-6">
        <div className="flex items-center gap-3 mb-6">
          <Settings2 className="w-6 h-6 text-primary" />
          <h2 className="text-2xl font-semibold text-foreground">General Settings</h2>
        </div>

        <div className="space-y-6">
          {/* Platform Name */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Platform Name</label>
            <input
              type="text"
              value={settings.platformName}
              onChange={(e) => handleSettingChange('platformName', e.target.value)}
              className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <p className="text-xs text-muted-foreground mt-1">Name displayed across the platform</p>
          </div>

          {/* Coin Settings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Proposal Fee (coins)</label>
              <input
                type="number"
                value={settings.proposalFee}
                onChange={(e) => handleSettingChange('proposalFee', parseInt(e.target.value))}
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <p className="text-xs text-muted-foreground mt-1">Fee deducted when submitting proposals</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Minimum Bid Amount</label>
              <input
                type="number"
                value={settings.minBidAmount}
                onChange={(e) => handleSettingChange('minBidAmount', parseInt(e.target.value))}
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <p className="text-xs text-muted-foreground mt-1">Minimum coins for proposals</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Maximum Bid Amount</label>
              <input
                type="number"
                value={settings.maxBidAmount}
                onChange={(e) => handleSettingChange('maxBidAmount', parseInt(e.target.value))}
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <p className="text-xs text-muted-foreground mt-1">Maximum coins for proposals</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Coin Rate (coins per $1)</label>
              <input
                type="number"
                min={1}
                value={settings.coinsPerDollar}
                onChange={(e) => handleSettingChange('coinsPerDollar', Math.max(1, parseInt(e.target.value || '1', 10)))}
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <p className="text-xs text-muted-foreground mt-1">Used for custom coin purchases</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Feature Toggles */}
      <Card className="p-6 mb-6">
        <h2 className="text-2xl font-semibold text-foreground mb-6">Feature Controls</h2>

        <div className="space-y-4">
          {/* Notifications Toggle */}
          <div className="flex items-center justify-between p-4 border border-border rounded-lg">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-primary" />
              <div>
                <p className="font-medium text-foreground">Email Notifications</p>
                <p className="text-sm text-muted-foreground">Enable/disable email notifications for users</p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.enableNotifications}
                onChange={(e) => handleSettingChange('enableNotifications', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
            </label>
          </div>

          {/* Maintenance Mode */}
          <div className="flex items-center justify-between p-4 border border-border rounded-lg">
            <div>
              <p className="font-medium text-foreground">Maintenance Mode</p>
              <p className="text-sm text-muted-foreground">Temporarily disable platform access for maintenance</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.maintenanceMode}
                onChange={(e) => handleSettingChange('maintenanceMode', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-destructive rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-destructive"></div>
            </label>
          </div>
        </div>
      </Card>

      {/* Save Button */}
      <div className="flex items-center gap-4">
        <Button
          onClick={handleSave}
          size="lg"
          className="gap-2"
        >
          <Save className="w-5 h-5" />
          Save Settings
        </Button>

        {saved && (
          <div className="flex items-center gap-2 text-green-600">
            <div className="w-2 h-2 bg-green-600 rounded-full"></div>
            <span className="text-sm font-medium">Settings saved successfully</span>
          </div>
        )}
      </div>

      {/* Danger Zone */}
      <Card className="p-6 mt-8 border-2 border-destructive/20">
        <h2 className="text-2xl font-semibold text-destructive mb-4">Danger Zone</h2>
        <p className="text-sm text-muted-foreground mb-4">
          These actions are irreversible. Please proceed with caution.
        </p>

        <div className="space-y-3">
          <Button variant="destructive" className="w-full">
            Reset All Data
          </Button>
          <Button variant="destructive" className="w-full">
            Clear Coin System
          </Button>
          <Button variant="destructive" className="w-full">
            Suspend All Users
          </Button>
        </div>
      </Card>
    </div>
  );
}
