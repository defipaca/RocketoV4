# Removing Demo Data

When real campaigns are available, follow these steps to remove demo data:

## Files to Update

### 1. BrowseQuestsPage.tsx
- Remove the `getDemoCampaigns()` function (lines ~59-177)
- Remove the demo data fallback logic in `loadData()` function
- Update the error handling to not fallback to demo data

### 2. QuestDetailsPage.tsx  
- Remove the `getDemoCampaign()` function (lines ~18-43)
- Remove the `getDemoTasks()` function (lines ~45-117)
- Remove the demo data fallback logic in `loadQuestDetails()` function

### 3. CommunityDashboard.tsx
- Remove any demo data functions if they exist
- Update to only show real campaigns

## What to Keep

- The external link functionality in TaskItem.tsx (this is useful for real campaigns too)
- The improved UI/UX improvements
- The database function fixes
- The quest verification system improvements

## Testing

After removing demo data:
1. Ensure the app gracefully handles empty campaign lists
2. Test error handling when no campaigns are available
3. Verify that real campaigns display properly
4. Test the quest completion flow with real data

## Benefits

- Cleaner codebase
- No confusion between demo and real data
- Better performance (no unnecessary demo data loading)
- Production-ready system
