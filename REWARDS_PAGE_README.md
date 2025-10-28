# Rewards Page - Production Ready

## Overview
A production-ready Rewards page with live Points Leaderboard using real Supabase data and realtime updates.

## Features
- **Live Points Leaderboard**: Top 10 users ranked by points with realtime updates
- **My Rewards Summary**: Current user's points balance and quest completion count
- **Tier Information**: Beta Free vs OG Lifetime tier detection and display
- **Realtime Updates**: Points changes update automatically without manual refresh
- **Confetti Effect**: Celebration animation when user's points increase
- **Responsive Design**: Works on desktop and mobile

## Database Schema
The page uses the following Supabase tables:
- `wallets`: Contains `points` and `lifetime_points` columns
- `user_profiles`: Contains `username`, `avatar_url`, `role`, and `og_badge` columns
- `submissions`: Used to calculate quest completion counts

## Environment Configuration

### Development
```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-dev-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-dev-anon-key
```

### Preview/Staging
```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-preview-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-preview-anon-key
```

### Production
```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-prod-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-prod-anon-key
```

## RLS Policies Required
The following RLS policies are needed for the rewards page to work:

```sql
-- Allow authenticated users to read wallet data
CREATE POLICY "Allow authenticated read wallets" ON wallets
FOR SELECT TO authenticated
USING (true);

-- Allow authenticated users to read user profiles
CREATE POLICY "Allow authenticated read user_profiles" ON user_profiles
FOR SELECT TO authenticated
USING (true);

-- Allow authenticated users to read submissions for quest counts
CREATE POLICY "Allow authenticated read submissions" ON submissions
FOR SELECT TO authenticated
USING (true);
```

## Components Created
- `Leaderboard.tsx`: Displays top 10 users with realtime updates
- `MyRewardsCard.tsx`: Shows current user's rewards summary
- `TierInfo.tsx`: Displays user tier information
- `Confetti.tsx`: Celebration animation component
- `State.tsx`: Loading, error, and empty state components
- `RewardsPage.tsx`: Main rewards page component

## Realtime Subscriptions
- Subscribes to `wallets` table updates for points changes
- Automatically refreshes leaderboard when any user's points change
- Updates current user's rewards card when their points change

## Performance Optimizations
- Limits leaderboard to top 10 users for fast loading
- Fetches current user's rank separately if not in top 10
- Memoizes rank calculations to prevent jitter
- Uses efficient database queries with proper indexing

## Testing Checklist
- [ ] Verified points data loads from correct tables
- [ ] Confirmed realtime updates work when points change
- [ ] Tested rank calculation accuracy
- [ ] Verified responsive design on mobile/desktop
- [ ] Confirmed loading states render properly
- [ ] Tested error handling for database failures
- [ ] Verified confetti effect triggers on points increase
- [ ] Confirmed tier detection works correctly

## Deployment Notes
- Ensure RLS policies are applied to all required tables
- Verify environment variables are set correctly for each environment
- Test realtime subscriptions work in production
- Monitor performance with large user bases
