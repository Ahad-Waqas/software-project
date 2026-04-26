'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Wallet, WalletTransaction } from '@/types';
import { mockWallets } from '@/lib/mock-data';
import { useAuth } from './auth-context';

interface WalletContextType {
  wallet: Wallet | null;
  wallets: Record<string, Wallet>;
  isLoading: boolean;
  addCoins: (amount: number, description: string) => void;
  deductCoins: (amount: number, description: string) => void;
  lockCoins: (amount: number, proposalId: string) => void;
  unlockCoins: (amount: number, proposalId: string) => void;
  transferCoinsToFreelancer: (amount: number, freelancerId: string, jobId: string) => void;
  lockCoinsForUser: (userId: string, amount: number, proposalId: string, jobId: string) => boolean;
  releasePaymentToFreelancer: (posterUserId: string, freelancerId: string, jobId: string, amount: number, platformFeePercent?: number) => boolean;
  addTransaction: (transaction: Omit<WalletTransaction, 'id' | 'createdAt'>) => void;
  getAvailableBalance: () => number;
  getLockedBalance: () => number;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [wallets, setWallets] = useState<Record<string, Wallet>>(mockWallets);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const storedWallets = localStorage.getItem('skillbridge_wallets');
    if (!storedWallets) return;
    try {
      const parsed = JSON.parse(storedWallets) as Record<string, Wallet>;
      setWallets(prev => ({ ...prev, ...parsed }));
    } catch (_error) {}
  }, []);

  useEffect(() => {
    localStorage.setItem('skillbridge_wallets', JSON.stringify(wallets));
  }, [wallets]);

  useEffect(() => {
    if (!user) {
      setWallet(null);
      return;
    }

    setWallets(prev => {
      if (prev[user.id]) {
        return prev;
      }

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

      return { ...prev, [user.id]: newWallet };
    });
  }, [user]);

  useEffect(() => {
    if (!user) {
      setWallet(null);
      return;
    }
    setWallet(wallets[user.id] || null);
  }, [wallets, user]);

  const addCoins = useCallback((amount: number, description: string) => {
    if (!user) return;

    setWallets(prev => {
      const current = prev[user.id];
      if (!current) return prev;

      const tx: WalletTransaction = {
        id: `tx_${Date.now()}`,
        userId: user.id,
        type: 'credit',
        amount,
        coinsAmount: amount,
        description,
        status: 'completed',
        createdAt: new Date().toISOString(),
      };

      return {
        ...prev,
        [user.id]: {
          ...current,
          availableCoins: current.availableCoins + amount,
          totalEarnings: current.totalEarnings + amount,
          transactions: [...current.transactions, tx],
          updatedAt: new Date().toISOString(),
        },
      };
    });
  }, [user]);

  const deductCoins = useCallback((amount: number, description: string) => {
    if (!user) return;

    setWallets(prev => {
      const current = prev[user.id];
      if (!current) return prev;

      const tx: WalletTransaction = {
        id: `tx_${Date.now()}`,
        userId: user.id,
        type: 'debit',
        amount,
        coinsAmount: amount,
        description,
        status: 'completed',
        createdAt: new Date().toISOString(),
      };

      return {
        ...prev,
        [user.id]: {
          ...current,
          availableCoins: Math.max(0, current.availableCoins - amount),
          totalSpent: current.totalSpent + amount,
          transactions: [...current.transactions, tx],
          updatedAt: new Date().toISOString(),
        },
      };
    });
  }, [user]);

  const lockCoinsForUser = useCallback((userId: string, amount: number, proposalId: string, jobId: string) => {
    const snapshotWallet = wallets[userId];
    if (!snapshotWallet || snapshotWallet.availableCoins < amount) {
      return false;
    }

    setWallets(prev => {
      const current = prev[userId];
      if (!current || current.availableCoins < amount) {
        return prev;
      }

      const tx: WalletTransaction = {
        id: `tx_${Date.now()}_${proposalId}`,
        userId,
        type: 'debit',
        amount,
        coinsAmount: amount,
        description: `Locked ${amount} coins for accepted proposal`,
        relatedId: jobId,
        relatedType: 'job',
        status: 'completed',
        createdAt: new Date().toISOString(),
      };

      return {
        ...prev,
        [userId]: {
          ...current,
          availableCoins: current.availableCoins - amount,
          lockedCoins: current.lockedCoins + amount,
          totalSpent: current.totalSpent + amount,
          transactions: [...current.transactions, tx],
          updatedAt: new Date().toISOString(),
        },
      };
    });

    return true;
  }, [wallets]);

  const lockCoins = useCallback((amount: number, proposalId: string) => {
    if (!user) return;
    lockCoinsForUser(user.id, amount, proposalId, proposalId);
  }, [lockCoinsForUser, user]);

  const unlockCoins = useCallback((amount: number, proposalId: string) => {
    if (!user) return;

    setWallets(prev => {
      const current = prev[user.id];
      if (!current) return prev;

      return {
        ...prev,
        [user.id]: {
          ...current,
          availableCoins: current.availableCoins + amount,
          lockedCoins: Math.max(0, current.lockedCoins - amount),
          updatedAt: new Date().toISOString(),
        },
      };
    });
  }, [user]);

  const releasePaymentToFreelancer = useCallback((
    posterUserId: string,
    freelancerId: string,
    jobId: string,
    amount: number,
    platformFeePercent = 5
  ) => {
    const snapshotPosterWallet = wallets[posterUserId];
    if (!snapshotPosterWallet || snapshotPosterWallet.lockedCoins < amount) {
      return false;
    }

    setWallets(prev => {
      const posterWallet = prev[posterUserId];
      if (!posterWallet || posterWallet.lockedCoins < amount) {
        return prev;
      }

      const freelancerWallet = prev[freelancerId] || {
        userId: freelancerId,
        availableCoins: 500,
        lockedCoins: 0,
        pendingBalance: 0,
        totalEarnings: 0,
        totalSpent: 0,
        transactions: [],
        updatedAt: new Date().toISOString(),
      };

      const fee = Math.round((amount * platformFeePercent) / 100);
      const freelancerAmount = Math.max(0, amount - fee);
      const now = new Date().toISOString();

      const posterTx: WalletTransaction = {
        id: `tx_${Date.now()}_${jobId}_release`,
        userId: posterUserId,
        type: 'transfer',
        amount,
        coinsAmount: amount,
        description: `Released ${amount} locked coins for completed job`,
        relatedId: jobId,
        relatedType: 'job',
        status: 'completed',
        createdAt: now,
      };

      const freelancerTx: WalletTransaction = {
        id: `tx_${Date.now()}_${jobId}_earn`,
        userId: freelancerId,
        type: 'credit',
        amount: freelancerAmount,
        coinsAmount: freelancerAmount,
        description: `Received ${freelancerAmount} coins from completed job (5% fee: ${fee})`,
        relatedId: jobId,
        relatedType: 'job',
        status: 'completed',
        createdAt: now,
      };

      return {
        ...prev,
        [posterUserId]: {
          ...posterWallet,
          lockedCoins: Math.max(0, posterWallet.lockedCoins - amount),
          transactions: [...posterWallet.transactions, posterTx],
          updatedAt: now,
        },
        [freelancerId]: {
          ...freelancerWallet,
          availableCoins: freelancerWallet.availableCoins + freelancerAmount,
          totalEarnings: freelancerWallet.totalEarnings + freelancerAmount,
          transactions: [...freelancerWallet.transactions, freelancerTx],
          updatedAt: now,
        },
      };
    });

    return true;
  }, [wallets]);

  const transferCoinsToFreelancer = useCallback((amount: number, freelancerId: string, jobId: string) => {
    if (!user) return;
    releasePaymentToFreelancer(user.id, freelancerId, jobId, amount, 5);
  }, [releasePaymentToFreelancer, user]);

  const addTransaction = useCallback((transaction: Omit<WalletTransaction, 'id' | 'createdAt'>) => {
    setWallets(prev => {
      const existingWallet = prev[transaction.userId];
      const current: Wallet | null = existingWallet || (transaction.type === 'credit' ? {
        userId: transaction.userId,
        availableCoins: 0,
        lockedCoins: 0,
        pendingBalance: 0,
        totalEarnings: 0,
        totalSpent: 0,
        transactions: [],
        updatedAt: new Date().toISOString(),
      } : null);
      if (!current) return prev;

      const newTransaction: WalletTransaction = {
        ...transaction,
        id: `tx_${Date.now()}`,
        createdAt: new Date().toISOString(),
      };

      let newAvailable = current.availableCoins;
      const shouldApplyBalanceChange = transaction.status === 'completed';
      if (shouldApplyBalanceChange && transaction.type === 'credit') {
        newAvailable += transaction.coinsAmount;
      } else if (shouldApplyBalanceChange && (transaction.type === 'debit' || transaction.type === 'transfer')) {
        newAvailable = Math.max(0, newAvailable - transaction.coinsAmount);
      }

      return {
        ...prev,
        [transaction.userId]: {
          ...current,
          availableCoins: newAvailable,
          transactions: [...current.transactions, newTransaction],
          totalEarnings: shouldApplyBalanceChange && transaction.type === 'credit'
            ? current.totalEarnings + transaction.amount
            : current.totalEarnings,
          totalSpent: shouldApplyBalanceChange && (transaction.type === 'debit' || transaction.type === 'transfer')
            ? current.totalSpent + transaction.amount
            : current.totalSpent,
          updatedAt: new Date().toISOString(),
        },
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
    wallets,
    isLoading,
    addCoins,
    deductCoins,
    lockCoins,
    unlockCoins,
    transferCoinsToFreelancer,
    lockCoinsForUser,
    releasePaymentToFreelancer,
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
