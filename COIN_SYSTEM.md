# Skill Bridge - Coin-Based System & Admin Panel Documentation

## Overview

Skill Bridge is a freelance marketplace platform where all transactions are conducted using a proprietary coin system. Users purchase coins via Stripe, then use those coins to interact with the platform (posting jobs, submitting proposals, etc.). Freelancers receive payment in coins upon job completion.

## Coin System Architecture

### Core Concepts

1. **Available Coins**: Coins the user has available to spend
2. **Locked Coins**: Coins temporarily locked when a proposal is accepted by a job poster
3. **Total Balance**: Available Coins + Locked Coins

### Coin Flow

#### For Freelancers:
1. Purchase coins via Stripe payment
2. Browse jobs and submit proposals (10 coin fee per proposal)
3. When a proposal is accepted, the job poster's coins are locked
4. Upon job completion, locked coins are automatically transferred to freelancer

#### For Job Posters:
1. Purchase coins via Stripe payment
2. Post a job with a budget in coins
3. Review and accept freelancer proposals
4. When proposal is accepted, coins are locked to ensure payment
5. When job is completed, coins are transferred to freelancer

#### Admin:
- Monitor all coin transactions
- Lock/unlock coins for specific jobs
- Issue refunds when needed
- Manage platform settings and fees

## Implementation Details

### Types Updated

All monetary values are now in coins:
- `Job.budgetCoins` - Job budget in coins
- `Job.lockedCoins` - Coins locked from job poster
- `Proposal.bidAmountCoins` - Freelancer's bid in coins
- `Proposal.proposalFeeCoins` - Fee deducted on submission
- `Wallet.availableCoins` - Available coins
- `Wallet.lockedCoins` - Locked coins

### Context Providers

#### WalletContext
Methods:
- `addCoins(amount, description)` - Add coins to balance
- `deductCoins(amount, description)` - Deduct coins from balance
- `lockCoins(amount, proposalId)` - Lock coins for accepted proposal
- `unlockCoins(amount, proposalId)` - Unlock coins if proposal rejected
- `transferCoinsToFreelancer(amount, freelancerId, jobId)` - Transfer on completion
- `getAvailableBalance()` - Get available coins
- `getLockedBalance()` - Get locked coins

#### AdminContext
Methods:
- `getStats()` - Get platform statistics
- `getReports()` - Get system reports
- `suspendUser(userId, reason)` - Suspend a user
- `deleteJob(jobId)` - Delete inappropriate job
- `flagProposal(proposalId, reason)` - Flag suspicious proposal
- `refundCoins(userId, amount, reason)` - Issue refund to user

## Testing the System

### Demo Accounts

#### Freelancer:
- Email: `alex@example.com`
- Password: `password123`
- Starting Balance: 2,500 coins
- Role: Freelancer

#### Job Poster:
- Email: `sarah@company.com`
- Password: `password123`
- Starting Balance: 5,000 coins
- Role: Job Poster

#### Admin:
- Email: `admin@skillbridge.com`
- Password: `password123`
- Role: Administrator

### Testing Workflows

#### 1. Browse Jobs and Submit Proposal (Freelancer)
1. Sign in as Alex (freelancer)
2. Navigate to "Browse Jobs"
3. Click on a job and review details (all amounts shown in coins)
4. Click "Submit Proposal"
5. Enter bid amount (in coins) and cover letter
6. Submit - 10 coins are deducted as proposal fee
7. View your proposals in "My Proposals" page

#### 2. Post Job and Accept Proposal (Job Poster)
1. Sign in as Sarah (job poster)
2. Go to "Post Job"
3. Enter job details with budget in coins
4. Submit job posting
5. Go to "My Jobs" to see posted jobs
6. View proposals received
7. Click "Accept" on a proposal - coins are locked
8. Freelancer's coins are locked until job completion

#### 3. Admin Dashboard
1. Sign in as admin
2. Click "Admin Dashboard" in sidebar (or navigate to `/admin`)
3. View platform statistics:
   - Total users
   - Active jobs
   - Total proposals
   - Total coins in system
   - Locked coins
   - Platform revenue

#### 4. Admin User Management
1. Navigate to Admin > Users
2. Search for users
3. View user details, roles, and KYC status
4. Suspend or take action on suspicious users

#### 5. Admin Jobs Management
1. Navigate to Admin > Jobs
2. Filter by status or search
3. View job budgets in coins
4. View locked coins for accepted proposals
5. Flag or delete inappropriate jobs

#### 6. Admin Wallet Management
1. Navigate to Admin > Wallet
2. View total coins in system and locked coins
3. Search for users
4. Issue refunds with reason
5. Monitor wallet activity

#### 7. Admin Reports
1. Navigate to Admin > Reports
2. View pending, investigating, resolved, and dismissed reports
3. Take action on reports
4. Add resolution notes

#### 8. Coin Purchase (Stripe Integration - Placeholder)
1. Go to Wallet page
2. Select a coin package (100, 500, 1000, 5000 coins)
3. See discount for bulk purchases
4. Click "Buy Now" (in real app, redirects to Stripe)
5. Current implementation uses mock data

## Coin Packages

Available packages with Stripe integration ready:

| Package | Coins | Price | Discount |
|---------|-------|-------|----------|
| Starter | 100 | $9.99 | None |
| Popular | 500 | $39.99 | 10% |
| Professional | 1000 | $69.99 | 15% |
| Enterprise | 5000 | $299.99 | 20% |

## Admin Panel Overview

### Pages

1. **Dashboard** (`/admin`)
   - Platform statistics
   - Overview metrics
   - System health

2. **Users** (`/admin/users`)
   - View all users
   - Search and filter
   - Suspend users
   - View KYC status

3. **Jobs** (`/admin/jobs`)
   - View all jobs with budgets in coins
   - See locked coins
   - Delete inappropriate jobs
   - Flag suspicious jobs

4. **Proposals** (`/admin/proposals`)
   - Monitor all proposals
   - View bid amounts and fees
   - Flag suspicious proposals
   - Filter by status

5. **Reports** (`/admin/reports`)
   - View system reports
   - Categorized by type (user, job, proposal, payment)
   - Track severity and status
   - Add resolution notes

6. **Wallet Management** (`/admin/wallet`)
   - Monitor coin system health
   - Issue refunds
   - View user balances
   - Track available vs locked coins

7. **Analytics** (`/admin/analytics`)
   - Growth metrics
   - User activity
   - Job completion rates
   - Coin system analysis

8. **Settings** (`/admin/settings`)
   - Configure platform parameters
   - Set proposal fees
   - Define bid limits
   - Toggle features
   - Maintenance mode

## Security Considerations

### Current Implementation (Development)
- Mock authentication with localStorage
- Mock coin transactions
- No real payment processing

### For Production

1. **Stripe Integration**
   - Replace placeholder Stripe form
   - Implement webhook handlers
   - Validate payments before crediting coins

2. **Database**
   - Move from localStorage to persistent database
   - Track all transactions immutably
   - Implement transaction audit logs

3. **Authentication**
   - Use proper authentication (Auth.js, Supabase Auth, etc.)
   - Implement 2FA for admin accounts
   - Session management

4. **Admin Access**
   - Restrict admin routes to admin role only
   - Audit all admin actions
   - Rate limiting on sensitive operations

5. **Coin System**
   - Validate all coin transfers
   - Prevent double-spending
   - Implement atomic transactions
   - Maintain coin ledger

## File Structure

```
/app
  /(admin)/
    admin/
      page.tsx                 # Dashboard
      users/page.tsx           # User management
      jobs/page.tsx            # Jobs management
      proposals/page.tsx        # Proposals management
      reports/page.tsx          # Reports management
      wallet/page.tsx           # Wallet management
      analytics/page.tsx        # Analytics
      settings/page.tsx         # Settings
    layout.tsx                 # Admin layout
  /(dashboard)/
    ... (user routes)

/components
  /admin
    admin-sidebar.tsx          # Admin navigation
    admin-header.tsx           # Admin header

/lib
  /contexts
    admin-context.tsx          # Admin state management
    wallet-context.tsx         # Coin/wallet management
    auth-context.tsx           # Authentication
    jobs-context.tsx           # Jobs management

/types
  index.ts                     # Updated types with coin system
```

## API Integration Points (For Backend)

### Endpoints Needed

```
POST /api/coins/purchase        # Stripe webhook
POST /api/coins/transfer        # Transfer coins between users
POST /api/jobs/accept-proposal  # Lock coins on proposal accept
POST /api/jobs/complete         # Transfer coins to freelancer
POST /api/admin/users/suspend   # Admin user suspension
POST /api/admin/refund          # Issue refund
GET /api/admin/stats            # Platform statistics
POST /api/admin/reports         # Create/update reports
```

## Future Enhancements

1. **Stripe Integration**
   - Implement real payment processing
   - Webhook handling for payment confirmation
   - Refund processing

2. **Advanced Analytics**
   - Charts and graphs
   - Export reports
   - Predictive analytics

3. **Automation**
   - Automatic job completion detection
   - Auto-transfer coins
   - Scheduled tasks

4. **User Features**
   - Coin transfer between users
   - Bulk coin purchase discounts
   - Referral bonuses

5. **Compliance**
   - KYC verification integration
   - AML checks
   - Tax reporting

## Support & Testing

For issues or questions:
1. Check the mock data in `/lib/mock-data.ts`
2. Review context implementations in `/lib/contexts/`
3. Test with provided demo accounts
4. Check browser console for any errors

## Notes

- All costs are displayed in coins throughout the application
- Coins are locked when proposals are accepted
- Coins are automatically transferred on job completion
- Admin panel provides full platform management
- System is ready for Stripe integration
