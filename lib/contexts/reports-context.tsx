'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AdminReport } from '@/types';

type ReportQueue = 'moderator' | 'admin';
type ResolverRole = 'moderator' | 'admin';

interface CreateReportInput {
  type: AdminReport['type'];
  title: string;
  description: string;
  severity: AdminReport['severity'];
  reportedBy?: string;
  reason: string;
  queue?: ReportQueue;
}

interface ReportsContextType {
  reports: AdminReport[];
  createReport: (report: CreateReportInput) => AdminReport;
  resolveReport: (reportId: string, resolution: string, role: ResolverRole) => void;
  escalateReport: (reportId: string, escalationNote: string, moderatorId?: string) => void;
  getModeratorReports: () => AdminReport[];
  getAdminReports: () => AdminReport[];
}

const STORAGE_KEY = 'platform_reports_v1';
const ReportsContext = createContext<ReportsContextType | undefined>(undefined);

export function ReportsProvider({ children }: { children: React.ReactNode }) {
  const [reports, setReports] = useState<AdminReport[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setReports(JSON.parse(stored));
        return;
      } catch (_error) {}
    }

    const seed: AdminReport[] = [
      {
        id: 'seed_report_1',
        type: 'user',
        title: 'Suspicious user behavior',
        description: 'User submitted repeated copy-paste proposals.',
        reason: 'spam',
        severity: 'medium',
        status: 'pending',
        queue: 'moderator',
        createdAt: new Date().toISOString(),
      },
    ];
    setReports(seed);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
  }, []);

  const persist = useCallback((next: AdminReport[]) => {
    setReports(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const createReport = useCallback((report: CreateReportInput) => {
    const newReport: AdminReport = {
      ...report,
      id: `report_${Date.now()}`,
      status: 'pending',
      queue: report.queue ?? 'moderator',
      createdAt: new Date().toISOString(),
    };

    setReports(prev => {
      const updated = [newReport, ...prev];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });

    return newReport;
  }, []);

  const resolveReport = useCallback((reportId: string, resolution: string, role: ResolverRole) => {
    setReports(prev => {
      const updated = prev.map(report =>
        report.id === reportId
          ? {
              ...report,
              status: 'resolved',
              resolution,
              resolvedAt: new Date().toISOString(),
              resolvedByRole: role,
            }
          : report
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const escalateReport = useCallback((reportId: string, escalationNote: string, moderatorId?: string) => {
    setReports(prev => {
      const updated = prev.map(report =>
        report.id === reportId
          ? {
              ...report,
              queue: 'admin',
              status: 'pending',
              escalationNote,
              escalatedBy: moderatorId,
              escalatedAt: new Date().toISOString(),
            }
          : report
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const getModeratorReports = useCallback(() => reports, [reports]);
  const getAdminReports = useCallback(
    () => reports.filter(report => report.queue === 'admin'),
    [reports]
  );

  const value = useMemo(
    () => ({
      reports,
      createReport,
      resolveReport,
      escalateReport,
      getModeratorReports,
      getAdminReports,
    }),
    [reports, createReport, resolveReport, escalateReport, getModeratorReports, getAdminReports]
  );

  return <ReportsContext.Provider value={value}>{children}</ReportsContext.Provider>;
}

export function useReports() {
  const context = useContext(ReportsContext);
  if (!context) {
    throw new Error('useReports must be used within ReportsProvider');
  }
  return context;
}
