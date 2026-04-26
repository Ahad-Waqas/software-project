// User Types
export type UserRole = 'freelancer' | 'job-poster' | 'admin' | 'moderator';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  profileImage?: string;
  bio?: string;
  skills?: string[];
  rating?: number;
  totalEarnings?: number;
  walletBalance?: number;
  kycVerified: boolean;
  kycData?: KYCData;
  createdAt: string;
  updatedAt: string;
}

export interface KYCData {
  documentType: 'passport' | 'driver-license' | 'national-id';
  documentNumber: string;
  documentImage: string;
  verificationStatus: 'pending' | 'verified' | 'rejected';
  verificationDate?: string;
}

// Job Types
export interface Job {
  id: string;
  title: string;
  description: string;
  category: string;
  budgetCoins: number; // Budget in coins
  budgetType: 'fixed' | 'hourly';
  duration: string;
  level: 'entry' | 'intermediate' | 'expert';
  skills: string[];
  status: 'open' | 'in-progress' | 'completed' | 'closed';
  posterUserId: string;
  proposals: string[];
  selectedProposal?: string;
  acceptedProposalId?: string; // ID of the accepted proposal
  lockedCoins: number; // Coins locked from job poster once proposal is accepted
  createdAt: string;
  updatedAt: string;
  savedByUsers?: string[];
  views?: number;
}

// Proposal Types
export interface Proposal {
  id: string;
  jobId: string;
  freelancerId: string;
  bidAmountCoins: number; // Bid amount in coins
  proposalFeeCoins: number; // Proposal fee (deducted when submitting)
  coverLetter: string;
  estimatedDuration: string;
  timeline: string;
  status: 'pending' | 'accepted' | 'rejected' | 'completed' | 'withdrawn';
  createdAt: string;
  updatedAt: string;
}

// Wallet & Transaction Types
export interface WalletTransaction {
  id: string;
  userId: string;
  type: 'credit' | 'debit' | 'transfer' | 'purchase';
  amount: number;
  coinsAmount: number;
  description: string;
  relatedId?: string;
  relatedType?: 'job' | 'proposal' | 'withdrawal';
  status: 'pending' | 'completed' | 'failed';
  createdAt: string;
}

export interface Wallet {
  userId: string;
  availableCoins: number; // Available coins for spending
  lockedCoins: number; // Coins locked in accepted proposals
  pendingBalance: number;
  totalEarnings: number;
  totalSpent: number;
  transactions: WalletTransaction[];
  updatedAt: string;
}

// Coin Package
export interface CoinPackage {
  id: string;
  name: string;
  coins: number;
  price: number;
  discount?: number;
  popular?: boolean;
}

// Auth Types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupData {
  name: string;
  email: string;
  password: string;
  phone: string;
  role: UserRole;
}

export interface OTPVerification {
  phone: string;
  otp: string;
}

// Report Types
export interface Report {
  id: string;
  reporterId: string;
  reportedUserId: string;
  reason: string;
  description: string;
  status: 'pending' | 'resolved' | 'dismissed';
  createdAt: string;
  resolvedAt?: string;
}

// Admin Types
export interface AdminStats {
  totalUsers: number;
  totalJobs: number;
  totalProposals: number;
  totalCoinsInSystem: number;
  totalCoinsLocked: number;
  platformRevenue: number;
  activeUsers: number;
  completedJobs: number;
}

export interface AdminReport {
  id: string;
  type: 'user' | 'job' | 'proposal' | 'payment';
  title: string;
  description: string;
  reason?: string;
  severity: 'low' | 'medium' | 'high';
  status: 'pending' | 'investigating' | 'resolved' | 'dismissed';
  reportedBy?: string;
  queue?: 'moderator' | 'admin';
  escalatedBy?: string;
  escalatedAt?: string;
  escalationNote?: string;
  resolvedByRole?: 'moderator' | 'admin';
  createdAt: string;
  resolvedAt?: string;
  resolution?: string;
}
