'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Wallet, WalletTransaction } from '@/types';
import { mockWallets } from '@/lib/mock-data';
import { useAuth } from './auth-context';

interface WalletContextType {
  wallet: Wallet | null;
  isLoading: boolean;
  addCoins: (amount: number, description: string) => void;
  deductCoins: (amount: number, description: string) => void;
  lockCoins: (amount: number, proposalId: string) => void;
  unlockCoins: (amount: number, proposalId: string) => void;
  transferCoinsToFreelancer: (amount: number, freelancerId: string, jobId: string) => void;
  addTransaction: (transaction: Omit<WalletTransaction, 'id' | 'createdAt'>) => void;
  getAvailableBalance: () => number;
  getLockedBalance: () => number;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Initialize wallet based on current user
  useEffect(() => {
    if (user) {
      const mockWallet = mockWallets[user.id as keyof typeof mockWallets];
      if (mockWallet) {
        setWallet(mockWallet);
      } else {
        // Create new wallet for new users
        const newWallet: Wallet = {
          userId: user.id,
          availableCoins: user.role === 'job-poster' ? 1000 : 500,
          lockedCoins: 0,
          pendingBalance: 0,
          totalEarnings: 0,
          totalSpent: 0,
          transactions: [],
          updatedAt: new Date().toISOString(),
        };
        setWallet(newWallet);
      }
    } else {
      setWallet(null);
    }
  }, [user]);

  const addCoins = useCallback((amount: number, description: string) => {
    setWallet(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        availableCoins: prev.availableCoins + amount,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const deductCoins = useCallback((amount: number, description: string) => {
    setWallet(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        availableCoins: Math.max(0, prev.availableCoins - amount),
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const lockCoins = useCallback((amount: number, proposalId: string) => {
    setWallet(prev => {
      if (!prev) return prev;
      const newAvailable = Math.max(0, prev.availableCoins - amount);
      return {
        ...prev,
        availableCoins: newAvailable,
        lockedCoins: prev.lockedCoins + amount,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const unlockCoins = useCallback((amount: number, proposalId: string) => {
    setWallet(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        availableCoins: prev.availableCoins + amount,
        lockedCoins: Math.max(0, prev.lockedCoins - amount),
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const transferCoinsToFreelancer = useCallback((amount: number, freelancerId: string, jobId: string) => {
    setWallet(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        lockedCoins: Math.max(0, prev.lockedCoins - amount),
        totalSpent: prev.totalSpent + amount,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const addTransaction = useCallback((transaction: Omit<WalletTransaction, 'id' | 'createdAt'>) => {
    setWallet(prev => {
      if (!prev) return prev;
      const newTransaction: WalletTransaction = {
        ...transaction,
        id: `tx_${Date.now()}`,
        createdAt: new Date().toISOString(),
      };

      // Update balance based on transaction type
      let newAvailable = prev.availableCoins;
      if (transaction.type === 'credit') {
        newAvailable += transaction.coinsAmount;
      } else if (transaction.type === 'debit') {
        newAvailable = Math.max(0, newAvailable - transaction.coinsAmount);
      }

      return {
        ...prev,
        availableCoins: newAvailable,
        transactions: [...prev.transactions, newTransaction],
        totalEarnings: transaction.type === 'credit' ? prev.totalEarnings + transaction.amount : prev.totalEarnings,
        totalSpent: transaction.type === 'debit' ? prev.totalSpent + transaction.amount : prev.totalSpent,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const getAvailableBalance = useCallback(() => {
    return wallet?.availableCoins || 0;
  }, [wallet]);

  const getLockedBalance = useCallback(() => {
    return wallet?.lockedCoins || 0;
  }, [wallet]);

  const value: WalletContextType = {
    wallet,
    isLoading,
    addCoins,
    deductCoins,
    lockCoins,
    unlockCoins,
    transferCoinsToFreelancer,
    addTransaction,
    getAvailableBalance,
    getLockedBalance,
  };

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within WalletProvider');
  }
  return context;
}
