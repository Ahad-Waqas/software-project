# Moderator Role Documentation

## Overview

The Moderator role has been separated from the Admin role in Skill Bridge. Moderators have specific responsibilities for community management, content moderation, and user conduct oversight without full system access.

## Role Comparison

### Admin Role
- Full platform control
- System administration
- Coin/wallet management
- Platform settings
- Analytics and reporting
- User account management

### Moderator Role
- Content moderation (jobs, proposals)
- Community report resolution
- User conduct enforcement
- Activity logging
- Flagging and warnings
- Suspension management

## Moderator Dashboard

Access the moderator dashboard at `/moderator`

### Dashboard Overview
- **Pending Reports**: Real-time count of unresolved reports
- **Resolved Today**: Track moderation activity
- **Flagged Items**: Monitor flagged jobs, proposals, and users
- **Quick Actions**: Fast access to common moderation tasks

## Moderator Capabilities

### Reports Management (`/moderator/reports`)
- View all community reports
- Filter by status (pending, investigating, resolved)
- Filter by severity (low, medium, high)
- Add resolution notes
- Mark reports as resolved
- Track report history

### Job Moderation (`/moderator/jobs`)
- Review flagged job postings
- Approve jobs
- Reject jobs with reason
- Track job moderation history

### Proposal Moderation (`/moderator/proposals`)
- Review flagged proposals
- Approve proposals
- Reject proposals with reason
- Monitor proposal quality

### User Management (`/moderator/users`)
- View suspended users
- Issue warnings
- Suspend users
- Unsuspend users
- Track user violations

### Moderation Logs (`/moderator/logs`)
- Complete audit trail of all moderation actions
- Filter by action type
- Track moderator activity
- Historical reference

## Demo Access

### Moderator Credentials
```
Email: moderator@skillbridge.com
Password: password123
```

### Test Scenarios

1. **Review a Report**
   - Go to Reports page
   - Click "Expand" on any pending report
   - Add resolution note
   - Click "Resolve"

2. **Flag a Job**
   - Go to Jobs page
   - View flagged jobs
   - Click "Approve" or "Reject"

3. **Suspend a User**
   - Go to Users page
   - Click "Expand" on suspended users
   - Click "Unsuspend" to reverse

4. **View Activity**
   - Go to Logs page
   - See all moderation actions
   - Filter by action type

## Context API

### useModerator Hook

```typescript
const {
  stats,           // Moderation statistics
  reports,         // List of reports
  flaggedJobs,     // Flagged job postings
  flaggedProposals,// Flagged proposals
  suspendedUsers,  // List of suspended users
  isLoading,       // Loading state

  // Actions
  getStats,        // Fetch statistics
  getReports,      // Fetch reports
  approveJob,      // Approve a job
  rejectJob,       // Reject a job
  flagJob,         // Flag a job
  unflagJob,       // Unflag a job
  flagProposal,    // Flag a proposal
  unflagProposal,  // Unflag a proposal
  warnUser,        // Issue user warning
  suspendUser,     // Suspend a user
  unsuspendUser,   // Unsuspend a user
  resolveReport,   // Resolve a report
  createReport,    // Create new report
  getModerationLogs,// Get activity logs
} = useModerator();
```

## User Types

The platform now supports four user roles:

1. **Freelancer** - Browse jobs, submit proposals
2. **Job Poster** - Post jobs, manage proposals
3. **Admin** - Full system control and settings
4. **Moderator** - Community management and content moderation

## Layout Structure

Moderator-specific routes are protected at `/moderator` and require `user.role === 'moderator'`

```
(moderator)/
├── layout.tsx           # Protected moderator layout
├── moderator/
│   ├── page.tsx        # Dashboard
│   ├── reports/        # Report management
│   ├── jobs/           # Job moderation
│   ├── proposals/      # Proposal moderation
│   ├── users/          # User management
│   └── logs/           # Activity logs
```

## Moderation Statistics

Moderators can view:
- Pending reports count
- Flagged users count
- Flagged jobs count
- Flagged proposals count
- Actions resolved today

## Data Persistence

All moderation actions are stored in component state with localStorage persistence:
- Reports and resolutions
- Flags and unflagges
- Suspensions and warnings
- Complete audit logs

## Future Enhancements

Potential features for moderator role:
- Bulk actions on multiple reports
- Custom moderation rules
- Team moderation with role assignments
- Advanced filtering and search
- Export moderation reports
- Webhook notifications
- API for third-party integrations
