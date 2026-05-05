'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { AdminStats, AdminReport, User, Job, Proposal } from '@/types';
import { mockUsers, mockJobs, mockProposals } from '@/lib/mock-data';

interface AdminContextType {
  stats: AdminStats | null;
  reports: AdminReport[];
  users: User[];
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
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);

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
    // Simulate API call
    setTimeout(() => {
      const mockReports: AdminReport[] = [
        {
          id: 'report1',
          type: 'user',
          title: 'Suspicious user activity',
          description: 'User freelancer2 submitted multiple identical proposals',
          severity: 'medium',
          status: 'investigating',
          createdAt: '2024-04-28',
        },
        {
          id: 'report2',
          type: 'payment',
          title: 'Payment processing error',
          description: 'Transaction failed to process for coin package purchase',
          severity: 'high',
          status: 'pending',
          createdAt: '2024-04-29',
        },
        {
          id: 'report3',
          type: 'job',
          title: 'Inappropriate job posting',
          description: 'Job title contains prohibited content',
          severity: 'high',
          status: 'resolved',
          resolution: 'Job deleted and user warned',
          resolvedAt: '2024-04-25',
          createdAt: '2024-04-24',
        },
      ];
      setReports(mockReports);
      setIsLoading(false);
    }, 500);
  }, []);

  const createReport = useCallback((report: Omit<AdminReport, 'id' | 'createdAt'>) => {
    const newReport: AdminReport = {
      ...report,
      id: `report_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setReports(prev => [...prev, newReport]);
  }, []);

  const resolveReport = useCallback((reportId: string, resolution: string) => {
    setReports(prev =>
      prev.map(report =>
        report.id === reportId
          ? {
              ...report,
              status: 'resolved',
              resolution,
              resolvedAt: new Date().toISOString(),
            }
          : report
      )
    );
  }, []);

  const suspendUser = useCallback((userId: string, reason: string) => {
    // In real app, this would update user status in database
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
    reports,
    users: Object.values(mockUsers),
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
