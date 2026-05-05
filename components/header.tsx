'use client';

import { useAuth } from '@/lib/contexts/auth-context';
import { useWallet } from '@/lib/contexts/wallet-context';
import { Avatar } from '@/components/ui/avatar';
import { Bell, Coins, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

export function Header() {
  const { user, logout } = useAuth();
  const { wallet, getAvailableBalance, getLockedBalance } = useWallet();
  const [showDropdown, setShowDropdown] = useState(false);

  return (
    <header className="sticky top-0 z-40 hidden lg:block bg-background border-b border-border">
      <div className="ml-64 px-6 py-4 flex items-center justify-between">
        <div className="flex-1" />

        {/* Right Actions */}
        <div className="flex items-center gap-4">
          {/* Wallet Balance */}
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors">
              <Coins className="w-5 h-5" />
              <div className="flex flex-col items-start">
                <span className="font-medium text-sm">{getAvailableBalance()} coins</span>
                <span className="text-xs opacity-75">{getLockedBalance()} locked</span>
              </div>
            </button>
          </div>

          {/* Notifications */}
          <button className="relative p-2 rounded-lg hover:bg-muted transition-colors">
            <Bell className="w-5 h-5 text-foreground" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full" />
          </button>

          {/* Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-muted transition-colors"
            >
              <Avatar
                src={user?.profileImage}
                alt={user?.name}
                className="w-8 h-8"
              />
              <div className="hidden sm:flex flex-col items-start">
                <span className="text-sm font-medium text-foreground">{user?.name}</span>
                <span className="text-xs text-muted-foreground">{user?.email}</span>
              </div>
              <ChevronDown className="w-4 h-4 text-muted-foreground" />
            </button>

            {/* Dropdown Menu */}
            {showDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-card border border-border rounded-lg shadow-lg py-2 z-50">
                <button
                  onClick={() => {
                    // Handle profile click
                    setShowDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                >
                  View Profile
                </button>
                <button
                  onClick={() => {
                    // Handle settings click
                    setShowDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                >
                  Settings
                </button>
                <hr className="my-2 border-border" />
                <button
                  onClick={() => {
                    logout();
                    setShowDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-destructive hover:bg-muted transition-colors"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
