# Skill Bridge - Quick Start Guide

## Getting Started

### Running the Application

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Open in browser
http://localhost:3000
```

## Test the Coin System

### Step 1: Sign In as Freelancer

**Email:** alex@example.com  
**Password:** password123

1. Click "Sign In" and use credentials above
2. Navigate to **Browse Jobs** in sidebar
3. See all jobs with budgets displayed in **coins** (not USD)
4. Click any job to view details

### Step 2: Submit a Proposal

1. On job detail page, click **"Submit Proposal"**
2. Enter:
   - **Bid Amount:** Any amount in coins (e.g., 4800)
   - **Timeline:** Your availability
   - **Cover Letter:** Your pitch
3. Submit proposal
   - **10 coins deducted** as proposal fee
   - Check wallet to see updated balance

### Step 3: View Your Wallet

1. Click **"Wallet"** in sidebar
2. See:
   - **Available Coins:** Ready to spend
   - **Locked Coins:** Coins locked in accepted proposals
   - **Total Balance:** Available + Locked
3. View coin packages (Starter, Popular, Professional, Enterprise)
4. Click "Buy Now" to purchase coins (placeholder Stripe form)

### Step 4: Sign In as Job Poster

**Email:** sarah@company.com  
**Password:** password123

1. Log out (click profile dropdown → Sign Out)
2. Sign in with job poster credentials
3. Go to **Post Job**
4. Enter job details:
   - **Title, Description, Skills needed**
   - **Budget in Coins** (e.g., 5000 coins - not USD!)
   - **Duration, Level, Category**
5. Submit job

### Step 5: Accept a Proposal (as Job Poster)

1. Go to **My Jobs** 
2. Click on any job
3. See proposals from freelancers with **coin bids**
4. Click **Accept** on a proposal
   - **Coins are locked** in your wallet
   - Freelancer is notified
   - Check wallet to see coins moved to "Locked"

### Step 6: Admin Dashboard

**Email:** admin@skillbridge.com  
**Password:** password123

1. Sign out and log in as admin
2. Click **Admin Dashboard** in sidebar (or go to `/admin`)
3. View platform statistics:
   - Total users, jobs, proposals
   - Total coins in system
   - Coins currently locked
   - Completion rate

### Step 7: Explore Admin Features

#### Users Management (`/admin/users`)
- Search for users by name or email
- View user roles and KYC status
- Suspend suspicious users

#### Jobs Management (`/admin/jobs`)
- View all jobs with budgets in **coins**
- See which jobs have locked coins
- Delete inappropriate jobs
- Flag suspicious jobs

#### Proposals Management (`/admin/proposals`)
- Monitor all proposals
- View bid amounts and proposal fees (10 coins each)
- Flag suspicious proposals
- Filter by status

#### Wallet Management (`/admin/wallet`)
- View total coins in system
- See locked vs available coins
- Issue refunds with reason
- Search and filter users

#### Reports (`/admin/reports`)
- View system reports by severity
- Monitor pending, investigating, resolved issues
- Add resolution notes
- Close reports

#### Analytics (`/admin/analytics`)
- View growth metrics
- User activity stats
- Job completion rates
- Coin system health

#### Settings (`/admin/settings`)
- Configure proposal fee (default: 10 coins)
- Set min/max bid amounts
- Toggle email notifications
- Enable maintenance mode

## Coin System Workflow

```
┌─────────────────────────────────────────────┐
│     1. USER PURCHASES COINS (Stripe)        │
│     Available Coins: +1000                  │
└─────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────┐
│   2. FREELANCER SUBMITS PROPOSAL            │
│   Available Coins: -10 (proposal fee)       │
│   New balance: 990 coins available          │
└─────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────┐
│   3. JOB POSTER ACCEPTS PROPOSAL            │
│   Job Poster's Locked Coins: +5000          │
│   (Coins reserved for this job)             │
└─────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────┐
│   4. JOB IS COMPLETED                       │
│   Locked Coins → Transferred to Freelancer  │
│   Freelancer gets 5000 coins                │
│   Job Poster's balance decreases            │
└─────────────────────────────────────────────┘
```

## Key Numbers to Remember

- **Proposal Fee:** 10 coins per proposal
- **Coin Packages:**
  - Starter: 100 coins = $9.99
  - Popular: 500 coins = $39.99 (10% off)
  - Professional: 1000 coins = $69.99 (15% off)
  - Enterprise: 5000 coins = $299.99 (20% off)

## What's Displayed in Coins

✅ Job budgets
✅ Proposal bids
✅ Wallet balances
✅ Transaction history
✅ Locked coins
✅ Refunds
✅ All costs and payments

## Important Notes

### Current Implementation (Development)
- ✅ All coin logic implemented
- ✅ Coin locking works
- ✅ Coin transfers ready
- ⏳ Stripe integration is placeholder (shows form)
- ⏳ Data persists in localStorage (not production database)

### For Production
You'll need to:
1. Connect to real database (Supabase, Neon, etc.)
2. Integrate with Stripe API
3. Implement proper authentication
4. Set up server actions for coin transfers
5. Add audit logging

## Troubleshooting

### "Page not found" when accessing admin routes
- Make sure you're signed in as admin user
- Check that user role is "admin"
- Clear browser cache and reload

### Coins not updating
- Check browser console for errors
- Ensure you're signed in
- Try refreshing the page
- Check localStorage is enabled

### Proposal fee not deducted
- The fee is deducted immediately
- Check wallet balance in header
- Go to Wallet page to see transaction history

## File Structure

```
/app
  /(dashboard)/          # User routes
  /(admin)/              # Admin routes
/lib
  /contexts/
    wallet-context.tsx   # Coin management
    admin-context.tsx    # Admin operations
/types
  index.ts               # Coin types
/components
  /admin/                # Admin UI components
```

## API Integration (For Backend)

When you're ready to add a real backend, these are the key operations:

```typescript
// Coin operations
POST /api/coins/deduct        // Deduct coins
POST /api/coins/lock          // Lock coins  
POST /api/coins/unlock        // Unlock coins
POST /api/coins/transfer      // Transfer coins

// Job operations
POST /api/jobs/accept-proposal       // Accept proposal (lock coins)
POST /api/jobs/complete              // Complete job (transfer coins)

// Admin operations
POST /api/admin/users/suspend        // Suspend user
POST /api/admin/refund               // Issue refund
GET /api/admin/stats                 // Get statistics
```

## Next Steps

1. **Explore the admin panel** - Try all 8 admin pages
2. **Test the workflow** - Create jobs and proposals
3. **View transactions** - Check wallet history
4. **Read documentation** - Check `COIN_SYSTEM.md` for details
5. **Plan integration** - Start database/Stripe integration

## Questions?

Refer to:
- `COIN_SYSTEM.md` - Detailed coin system documentation
- `IMPLEMENTATION_SUMMARY.md` - What was built and why
- Code comments in `/lib/contexts/` - Implementation details

## Happy Testing! 🎉

You now have a fully functional coin-based marketplace platform with:
- ✅ Complete coin system
- ✅ Admin panel
- ✅ User management
- ✅ Analytics & reporting
- ✅ Ready for production integration
