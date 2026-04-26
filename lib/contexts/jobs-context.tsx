'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Job, Proposal } from '@/types';
import { mockJobs, mockProposals } from '@/lib/mock-data';

interface JobsContextType {
  jobs: Job[];
  proposals: Proposal[];
  savedJobs: string[];
  myJobs: Job[];
  myProposals: Proposal[];
  createJob: (jobData: Omit<Job, 'id' | 'proposals' | 'acceptedProposalId' | 'lockedCoins' | 'createdAt' | 'updatedAt' | 'savedByUsers' | 'views'>) => Job;
  saveJob: (jobId: string) => void;
  unsaveJob: (jobId: string) => void;
  isSaved: (jobId: string) => boolean;
  submitProposal: (jobId: string, proposal: Omit<Proposal, 'id' | 'createdAt' | 'updatedAt'>) => void;
  acceptProposal: (proposalId: string, jobId: string) => void;
  rejectProposal: (proposalId: string) => void;
  deleteJob: (jobId: string) => void;
  deleteProposal: (proposalId: string) => void;
  updateJobStatus: (jobId: string, status: Job['status']) => void;
  updateProposalStatus: (proposalId: string, status: Proposal['status']) => void;
  getJobById: (jobId: string) => Job | undefined;
  getProposalsByJob: (jobId: string) => Proposal[];
  getProposalsByFreelancer: (freelancerId: string) => Proposal[];
  getJobsByPoster: (posterId: string) => Job[];
  getProposalById: (proposalId: string) => Proposal | undefined;
}

const JobsContext = createContext<JobsContextType | undefined>(undefined);

export function JobsProvider({ children }: { children: React.ReactNode }) {
  const [jobs, setJobs] = useState<Job[]>(mockJobs);
  const [proposals, setProposals] = useState<Proposal[]>(mockProposals);
  const [savedJobs, setSavedJobs] = useState<string[]>([]);

  // Load data from localStorage on mount
  useEffect(() => {
    const storedJobs = localStorage.getItem('skillbridge_jobs');
    const storedProposals = localStorage.getItem('skillbridge_proposals');
    const storedSaved = localStorage.getItem('savedJobs');

    try {
      if (storedJobs) {
        setJobs(JSON.parse(storedJobs));
      }
      if (storedProposals) {
        setProposals(JSON.parse(storedProposals));
      }
      if (storedSaved) {
        setSavedJobs(JSON.parse(storedSaved));
      }
    } catch (error) {
      console.log('[v0] Failed to parse stored data');
    }
  }, []);

  // Persist jobs to localStorage
  useEffect(() => {
    localStorage.setItem('skillbridge_jobs', JSON.stringify(jobs));
  }, [jobs]);

  // Persist proposals to localStorage
  useEffect(() => {
    localStorage.setItem('skillbridge_proposals', JSON.stringify(proposals));
  }, [proposals]);

  const createJob = useCallback((jobData: Omit<Job, 'id' | 'proposals' | 'acceptedProposalId' | 'lockedCoins' | 'createdAt' | 'updatedAt' | 'savedByUsers' | 'views'>) => {
    const newJob: Job = {
      ...jobData,
      id: `job_${Date.now()}`,
      proposals: [],
      lockedCoins: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      savedByUsers: [],
      views: 0,
    };

    setJobs(prev => [newJob, ...prev]);
    return newJob;
  }, []);

  const saveJob = useCallback((jobId: string) => {
    setSavedJobs(prev => {
      const updated = Array.from(new Set([...prev, jobId]));
      localStorage.setItem('savedJobs', JSON.stringify(updated));
      return updated;
    });

    // Update job's savedByUsers
    setJobs(prev => 
      prev.map(job => 
        job.id === jobId 
          ? { ...job, savedByUsers: Array.from(new Set([...(job.savedByUsers || []), jobId])) }
          : job
      )
    );
  }, []);

  const unsaveJob = useCallback((jobId: string) => {
    setSavedJobs(prev => {
      const updated = prev.filter(id => id !== jobId);
      localStorage.setItem('savedJobs', JSON.stringify(updated));
      return updated;
    });

    // Update job's savedByUsers
    setJobs(prev => 
      prev.map(job => 
        job.id === jobId 
          ? { ...job, savedByUsers: (job.savedByUsers || []).filter(id => id !== jobId) }
          : job
      )
    );
  }, []);

  const isSaved = useCallback((jobId: string) => {
    return savedJobs.includes(jobId);
  }, [savedJobs]);

  const submitProposal = useCallback((jobId: string, proposal: Omit<Proposal, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newProposal: Proposal = {
      ...proposal,
      id: `proposal_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setProposals(prev => [...prev, newProposal]);

    // Update job's proposals list
    setJobs(prev =>
      prev.map(job =>
        job.id === jobId
          ? { ...job, proposals: [...job.proposals, newProposal.id] }
          : job
      )
    );
  }, []);

  const getJobById = useCallback((jobId: string) => {
    return jobs.find(job => job.id === jobId);
  }, [jobs]);

  const getProposalsByJob = useCallback((jobId: string) => {
    return proposals.filter(p => p.jobId === jobId);
  }, [proposals]);

  const getProposalsByFreelancer = useCallback((freelancerId: string) => {
    return proposals.filter(p => p.freelancerId === freelancerId);
  }, [proposals]);

  const getJobsByPoster = useCallback((posterId: string) => {
    return jobs.filter(job => job.posterUserId === posterId);
  }, [jobs]);

  const getProposalById = useCallback((proposalId: string) => {
    return proposals.find(p => p.id === proposalId);
  }, [proposals]);

  const acceptProposal = useCallback((proposalId: string, jobId: string) => {
    // Update the accepted proposal status
    setProposals(prev =>
      prev.map(p => {
        if (p.id === proposalId) {
          return { ...p, status: 'accepted' as const };
        }
        // Auto-reject all other proposals for this job
        if (p.jobId === jobId && p.status === 'pending') {
          return { ...p, status: 'rejected' as const };
        }
        return p;
      })
    );

    // Update job to mark as accepted proposal
    setJobs(prev =>
      prev.map(job => {
        if (job.id === jobId) {
          const accepted = proposals.find(p => p.id === proposalId);
          return {
            ...job,
            acceptedProposalId: proposalId,
            status: 'in-progress' as const,
            lockedCoins: accepted?.bidAmountCoins || 0,
          };
        }
        return job;
      })
    );
  }, [proposals]);

  const rejectProposal = useCallback((proposalId: string) => {
    setProposals(prev =>
      prev.map(p =>
        p.id === proposalId
          ? { ...p, status: 'rejected' as const }
          : p
      )
    );
  }, []);

  const deleteJob = useCallback((jobId: string) => {
    // Remove job from jobs list
    setJobs(prev => prev.filter(job => job.id !== jobId));
    
    // Remove associated proposals
    setProposals(prev => prev.filter(p => p.jobId !== jobId));
    
    // Remove from saved jobs
    setSavedJobs(prev => {
      const updated = prev.filter(id => id !== jobId);
      localStorage.setItem('savedJobs', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const deleteProposal = useCallback((proposalId: string) => {
    setProposals(prev => prev.filter(p => p.id !== proposalId));
  }, []);

  const updateJobStatus = useCallback((jobId: string, status: Job['status']) => {
    setJobs(prev =>
      prev.map(job =>
        job.id === jobId
          ? { ...job, status, updatedAt: new Date().toISOString() }
          : job
      )
    );
  }, []);

  const updateProposalStatus = useCallback((proposalId: string, status: Proposal['status']) => {
    setProposals(prev =>
      prev.map(p =>
        p.id === proposalId
          ? { ...p, status, updatedAt: new Date().toISOString() }
          : p
      )
    );
  }, []);

  const myJobs = getJobsByPoster('jobposter1'); // Default to demo job poster
  const myProposals = getProposalsByFreelancer('freelancer1'); // Default to demo freelancer

  const value: JobsContextType = {
    jobs,
    proposals,
    savedJobs,
    myJobs,
    myProposals,
    createJob,
    saveJob,
    unsaveJob,
    isSaved,
    submitProposal,
    acceptProposal,
    rejectProposal,
    deleteJob,
    deleteProposal,
    updateJobStatus,
    updateProposalStatus,
    getJobById,
    getProposalsByJob,
    getProposalsByFreelancer,
    getJobsByPoster,
    getProposalById,
  };

  return <JobsContext.Provider value={value}>{children}</JobsContext.Provider>;
}

export function useJobs() {
  const context = useContext(JobsContext);
  if (!context) {
    throw new Error('useJobs must be used within JobsProvider');
  }
  return context;
}
