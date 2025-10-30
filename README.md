



# Rocketo MVP - Modular Community Growth Platform

A two-sided marketplace connecting startups with their future community through meaningful campaigns and rewarding missions.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Supabase account
- Environment variables configured

### Setup

1. **Clone and install dependencies:**
   ```bash
   npm install
   ```

2. **Set up Supabase:**
   - Create a new Supabase project
   - Run the database migrations:
     ```bash
     npm run db:migrate
     ```

3. **Configure environment variables:**
   ```bash
   # Create .env file in the apps/web directory
   cd apps/web
   touch .env
   
   # Add your Supabase credentials to apps/web/.env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

## 🏗️ Architecture

### Monorepo Structure

```
/apps
  /web              # Frontend application with routing and pages
/packages
  /config           # Environment variables, feature flags, constants
  /ui               # Shared React components and design system  
  /domain           # Pure TypeScript domain logic and contracts
  /services         # External service adapters (auth, metrics, etc.)
  /data             # Database queries, migrations, and Supabase client
```

### Key Principles

- **Contract-First:** Each module exposes minimal, stable APIs
- **Feature Flags:** Toggle functionality without code changes
- **Event-Driven:** Domain events for loose coupling between modules
- **Type Safety:** Strong TypeScript contracts throughout

## 🎛️ Feature Flags

Configure features in `packages/config/src/flags.ts`:

```typescript
export const features = {
  cashRewards: false,                    // Enable cash payouts
  referrals: false,                      // Referral system
  socialTasks: true,                     // Social media tasks
  autoApproveLowValueSubmissions: false, // Auto-approve < 50pt tasks
  leaderboardWeekly: true,               // Weekly leaderboards
  wallets: {
    crypto: false,                       // Crypto wallet integration
  },
};
```

## 📊 User Roles & Permissions

### Community Members
- Browse and participate in published campaigns
- Submit proof for task completion
- Earn and redeem points for rewards
- View leaderboards and activity history

### Startup Users  
- Request verification for startup profile
- Create and manage campaigns (when verified)
- Review community submissions
- Track campaign performance metrics

### Admin Users
- Review and approve/reject startup verification requests
- Moderate submissions across all campaigns
- Manage reward catalog
- Access platform analytics and exports

## 🔄 Core Workflows

### 1. Startup Onboarding
```
Sign up → Create startup profile → Admin verification → Can publish campaigns
```

### 2. Campaign Lifecycle  
```
Create draft → Add tasks → Publish → Community participation → Review submissions → Close
```

### 3. Community Participation
```
Browse campaigns → Start tasks → Submit proof → Approval → Points credited → Redeem rewards
```

## 🗄️ Database Schema

Key tables:
- `user_profiles` - Role management and user metadata
- `startup_profiles` - Startup verification and company details
- `campaigns` - Marketing campaigns with budgets and status
- `tasks` - Individual tasks within campaigns
- `submissions` - User proof submissions and reviews
- `wallets` - Point balances and transaction history
- `rewards` - Redeemable reward catalog

### Migrations

All migrations are in `supabase/migrations/` and include:
- Full schema with RLS policies
- Wallet functions for safe point operations
- Site statistics caching
- Admin and demo data seeding

## 🔧 Extension Points

The modular architecture supports easy extensions:

### New Task Types
```typescript
// Add to packages/domain/types.ts
export type TaskType = 'visit' | 'signup' | 'use_feature' | 'custom' | 'your_new_type';

// Register handler in UI
const taskTypeHandlers = {
  your_new_type: YourNewTaskComponent,
};
```

### Payment Integrations
```typescript
// Implement PayoutService contract
export interface PayoutService {
  initiatePayout(userId: string, amount: number): Promise<void>;
}

// Enable via feature flag
features.wallets.crypto = true;
```

### Analytics Integrations
```typescript
// Subscribe to domain events
eventEmitter.subscribe('SubmissionApproved', async (event) => {
  await analytics.track('task_completed', event.data);
});
```

## 🧪 Testing

```bash
# Run all tests
npm run test

# Test specific package
npm run test packages/domain

# Contract tests
npm run test:contracts
```

## 📦 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Bolt Hosting
The application can be deployed directly to Bolt Hosting with automatic builds and deployments.

## 🛡️ Security

- Row Level Security (RLS) on all Supabase tables
- Role-based access control throughout the application
- Rate limiting on submissions and API calls
- Input validation and sanitization
- CORS protection on all endpoints

## 📈 Monitoring & Analytics

- Built-in metrics collection for user actions
- Campaign performance tracking
- Real-time site statistics
- Admin dashboard with key metrics
- Export capabilities for campaign data

## 🔧 Configuration

### Environment Variables
- `VITE_SUPABASE_URL` - Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Supabase anonymous key

### Constants  
Configure in `packages/config/src/constants.ts`:
- Point reward ranges (10-1000 pts)
- Campaign budget limits ($100-$50K)
- File upload limits (5MB)
- Rate limiting thresholds

## 🤝 Contributing

1. Follow the modular architecture principles
2. Add tests for new functionality
3. Update documentation for API changes
4. Use feature flags for new features
5. Maintain type safety throughout

## 📄 License

MIT License - see LICENSE file for details# Force new deployment Mon Sep 15 10:32:31 +08 2025
