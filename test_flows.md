# COMPREHENSIVE USER FLOW TESTING

## Flow 1: New Community User Sign-Up
1. User visits /auth/signup
2. Selects "Community" role
3. Completes sign-up process
4. Should be redirected to /app-dashboard
5. RoleBasedRedirect should redirect to /community
6. Should see CommunityDashboard

## Flow 2: New Startup User Sign-Up
1. User visits /auth/signup
2. Selects "Startup" role
3. Completes sign-up process
4. Should be redirected to /app-dashboard
5. RoleBasedRedirect should redirect to /startup
6. Should see StartupDashboard with "Create Profile" button
7. Click "Create Profile" should go to /startup/profile
8. Complete profile creation should redirect to /startup dashboard

## Flow 3: Existing User Sign-In
1. User visits /auth/signin
2. Signs in with existing credentials
3. Should be redirected to /app-dashboard
4. RoleBasedRedirect should redirect to correct dashboard based on role

## Flow 4: Role Switching (Community to Startup)
1. User is on /community dashboard
2. Clicks "Project" button in header
3. Should switch role to startup_unverified
4. Should navigate to /startup
5. Should see startup dashboard or create profile page

## Flow 5: Role Switching (Startup to Community)
1. User is on /startup dashboard
2. Clicks "Community" button in header
3. Should switch role to community
4. Should navigate to /community
5. Should see community dashboard

## Flow 6: Navigation Between Pages
1. Test all navigation links work
2. Test back/forward browser navigation
3. Test direct URL access
4. Test protected routes

## Issues Found:
1. ✅ Fixed: SignUpPage and SignInPage redirecting directly instead of using /app-dashboard
2. ✅ Fixed: StartupDashboard button navigating to wrong route
3. ✅ Fixed: getStartupByOwner using .single() instead of .maybeSingle()
4. ✅ Fixed: RoleBasedRedirect causing infinite loops
