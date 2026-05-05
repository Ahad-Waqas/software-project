'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { AdminReport, User, Job, Proposal } from '@/types';
import { mockJobs, mockProposals } from '@/lib/mock-data';

interface ModerationStats {
  pendingReports: number;
  flaggedUsers: number;
  flaggedJobs: number;
  flaggedProposals: number;
  resolvedToday: number;
}

interface ModerationLog {
  id: string;
  action: 'warn' | 'suspend' | 'unsuspend' | 'delete-content' | 'approve-job' | 'reject-job';
  targetId: string;
  targetType: 'user' | 'job' | 'proposal';
  reason: string;
  moderatorId: string;
  createdAt: string;
}

interface ModeratorContextType {
  stats: ModerationStats | null;
  reports: AdminReport[];
  flaggedJobs: Job[];
  flaggedProposals: Proposal[];
  suspendedUsers: string[];
  isLoading: boolean;
  
  // Moderator actions
  getStats: () => void;
  getReports: () => void;
  approveJob: (jobId: string) => void;
  rejectJob: (jobId: string, reason: string) => void;
  flagJob: (jobId: string, reason: string) => void;
  unflagJob: (jobId: string) => void;
  flagProposal: (proposalId: string, reason: string) => void;
  unflagProposal: (proposalId: string) => void;
  warnUser: (userId: string, reason: string) => void;
  suspendUser: (userId: string, reason: string) => void;
  unsuspendUser: (userId: string) => void;
  resolveReport: (reportId: string, resolution: string) => void;
  createReport: (report: Omit<AdminReport, 'id' | 'createdAt'>) => void;
  getModerationLogs: () => ModerationLog[];
}

const ModeratorContext = createContext<ModeratorContextType | undefined>(undefined);

export function ModeratorProvider({ children }: { children: React.ReactNode }) {
  const [stats, setStats] = useState<ModerationStats | null>(null);
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [flaggedJobs, setFlaggedJobs] = useState<Job[]>([]);
  const [flaggedProposals, setFlaggedProposals] = useState<Proposal[]>([]);
  const [suspendedUsers, setSuspendedUsers] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [moderationLogs, setModerationLogs] = useState<ModerationLog[]>([]);

  const getStats = useCallback(() => {
    setIsLoading(true);
    setTimeout(() => {
      const newStats: ModerationStats = {
        pendingReports: reports.filter(r => r.status === 'pending').length,
        flaggedUsers: suspendedUsers.length,
        flaggedJobs: flaggedJobs.length,
        flaggedProposals: flaggedProposals.length,
        resolvedToday: 5,
      };
      setStats(newStats);
      setIsLoading(false);
    }, 300);
  }, [reports, suspendedUsers, flaggedJobs, flaggedProposals]);

  const getReports = useCallback(() => {
    setIsLoading(true);
    setTimeout(() => {
      const mockReports: AdminReport[] = [
        {
          id: 'report1',
          type: 'user',
          title: 'Suspicious user behavior',
          description: 'User submitting multiple identical proposals across jobs',
          severity: 'medium',
          status: 'pending',
          createdAt: '2024-05-02',
        },
        {
          id: 'report2',
          type: 'job',
          title: 'Potentially fraudulent job posting',
          description: 'Job title seems misleading compared to description',
          severity: 'high',
          status: 'pending',
          createdAt: '2024-05-01',
        },
        {
          id: 'report3',
          type: 'proposal',
          title: 'Spam proposal detected',
          description: 'Generic proposal message copied across multiple jobs',
          severity: 'low',
          status: 'pending',
          createdAt: '2024-05-01',
        },
      ];
      setReports(mockReports);
      setIsLoading(false);
    }, 300);
  }, []);

  const approveJob = useCallback((jobId: string) => {
    addLog('approve-job', jobId, 'job', 'Job approved by moderator');
  }, []);

  const rejectJob = useCallback((jobId: string, reason: string) => {
    addLog('reject-job', jobId, 'job', reason);
    setFlaggedJobs(prev => prev.filter(j => j.id !== jobId));
  }, []);

  const flagJob = useCallback((jobId: string, reason: string) => {
    const job = mockJobs.find(j => j.id === jobId);
    if (job && !flaggedJobs.find(j => j.id === jobId)) {
      setFlaggedJobs(prev => [...prev, job]);
      addLog('delete-content', jobId, 'job', reason);
    }
  }, [flaggedJobs]);

  const unflagJob = useCallback((jobId: string) => {
    setFlaggedJobs(prev => prev.filter(j => j.id !== jobId));
  }, []);

  const flagProposal = useCallback((proposalId: string, reason: string) => {
    const proposal = mockProposals.find(p => p.id === proposalId);
    if (proposal && !flaggedProposals.find(p => p.id === proposalId)) {
      setFlaggedProposals(prev => [...prev, proposal]);
      addLog('delete-content', proposalId, 'proposal', reason);
    }
  }, [flaggedProposals]);

  const unflagProposal = useCallback((proposalId: string) => {
    setFlaggedProposals(prev => prev.filter(p => p.id !== proposalId));
  }, []);

  const warnUser = useCallback((userId: string, reason: string) => {
    addLog('warn', userId, 'user', reason);
  }, []);

  const suspendUser = useCallback((userId: string, reason: string) => {
    if (!suspendedUsers.includes(userId)) {
      setSuspendedUsers(prev => [...prev, userId]);
      addLog('suspend', userId, 'user', reason);
    }
  }, [suspendedUsers]);

  const unsuspendUser = useCallback((userId: string) => {
    setSuspendedUsers(prev => prev.filter(u => u !== userId));
  }, []);

  const resolveReport = useCallback((reportId: string, resolution: string) => {
    setReports(prev =>
      prev.map(r =>
        r.id === reportId
          ? { ...r, status: 'resolved' as const, resolution }
          : r
      )
    );
  }, []);

  const createReport = useCallback((report: Omit<AdminReport, 'id' | 'createdAt'>) => {
    const newReport: AdminReport = {
      ...report,
      id: `report_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setReports(prev => [...prev, newReport]);
  }, []);

  const addLog = (action: ModerationLog['action'], targetId: string, targetType: 'user' | 'job' | 'proposal', reason: string) => {
    const log: ModerationLog = {
      id: `log_${Date.now()}`,
      action,
      targetId,
      targetType,
      reason,
      moderatorId: 'moderator1',
      createdAt: new Date().toISOString(),
    };
    setModerationLogs(prev => [log, ...prev]);
  };

  const getModerationLogs = useCallback(() => moderationLogs, [moderationLogs]);

  const value: ModeratorContextType = {
    stats,
    reports,
    flaggedJobs,
    flaggedProposals,
    suspendedUsers,
    isLoading,
    getStats,
    getReports,
    approveJob,
    rejectJob,
    flagJob,
    unflagJob,
    flagProposal,
    unflagProposal,
    warnUser,
    suspendUser,
    unsuspendUser,
    resolveReport,
    createReport,
    getModerationLogs,
  };

  return (
    <ModeratorContext.Provider value={value}>
      {children}
    </ModeratorContext.Provider>
  );
}

export function useModerator() {
  const context = useContext(ModeratorContext);
  if (!context) {
    throw new Error('useModerator must be used within ModeratorProvider');
  }
  return context;
}
