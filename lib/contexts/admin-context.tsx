'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { AdminStats, AdminReport, User, Job, Proposal } from '@/types';
import { mockUsers, mockJobs, mockProposals } from '@/lib/mock-data';
import { useReports } from '@/lib/contexts/reports-context';
import { getAllUsers, suspendUserById } from '@/lib/user-access';

interface AdminContextType {
  stats: AdminStats | null;
  reports: AdminReport[];
  users: User[];
  jobs: Job[];
  proposals: Proposal[];
  isLoading: boolean;
  
  // Admin actions
  getStats: () => void;
  getReports: () => void;
  createReport: (report: Omit<AdminReport, 'id' | 'createdAt'>) => void;
  resolveReport: (reportId: string, resolution: string) => void;
  suspendUser: (userId: string, reason: string) => void;
  flagProposal: (proposalId: string, reason: string) => void;
  refundCoins: (userId: string, amount: number, reason: string) => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const {
    getAdminReports,
    createReport: createSharedReport,
    resolveReport: resolveSharedReport,
  } = useReports();

  useEffect(() => {
    setUsers(getAllUsers());
  }, []);

  const getStats = useCallback(() => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      const totalCoinsLocked = mockJobs.reduce((acc, job) => acc + job.lockedCoins, 0);
      const totalCoins = Object.values(mockUsers).reduce((acc, user) => {
        const wallet = mockUsers[user.id as keyof typeof mockUsers];
        return acc + ((wallet as any)?.walletBalance || 0);
      }, 0);

      const newStats: AdminStats = {
        totalUsers: Object.keys(mockUsers).length,
        totalJobs: mockJobs.length,
        totalProposals: mockProposals.length,
        totalCoinsInSystem: totalCoins,
        totalCoinsLocked: totalCoinsLocked,
        platformRevenue: 45000,
        activeUsers: Math.floor(Object.keys(mockUsers).length * 0.7),
        completedJobs: Math.floor(mockJobs.length * 0.3),
      };
      setStats(newStats);
      setIsLoading(false);
    }, 500);
  }, []);

  const getReports = useCallback(() => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 200);
  }, []);

  const createReport = useCallback((report: Omit<AdminReport, 'id' | 'createdAt'>) => {
    createSharedReport({
      ...report,
      reason: report.reason || report.description,
      queue: report.queue ?? 'admin',
    });
  }, [createSharedReport]);

  const resolveReport = useCallback((reportId: string, resolution: string) => {
    resolveSharedReport(reportId, resolution, 'admin');
  }, [resolveSharedReport]);

  const suspendUser = useCallback((userId: string, reason: string) => {
    suspendUserById(userId, reason);
    createReport({
      type: 'user',
      title: `User suspended: ${userId}`,
      description: `Reason: ${reason}`,
      severity: 'high',
      status: 'resolved',
    });
  }, [createReport]);

  const flagProposal = useCallback((proposalId: string, reason: string) => {
    createReport({
      type: 'proposal',
      title: `Proposal flagged: ${proposalId}`,
      description: `Reason: ${reason}`,
      severity: 'medium',
      status: 'pending',
    });
  }, [createReport]);

  const refundCoins = useCallback((userId: string, amount: number, reason: string) => {
    createReport({
      type: 'payment',
      title: `Refund issued: ${amount} coins`,
      description: `User: ${userId}, Reason: ${reason}`,
      severity: 'low',
      status: 'resolved',
    });
  }, [createReport]);

  const value: AdminContextType = {
    stats,
    reports: getAdminReports(),
    users,
    jobs: mockJobs,
    proposals: mockProposals,
    isLoading,
    getStats,
    getReports,
    createReport,
    resolveReport,
    suspendUser,
    flagProposal,
    refundCoins,
  };

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within AdminProvider');
  }
  return context;
}
