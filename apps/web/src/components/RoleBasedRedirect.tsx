/** @format */

import { useAuth as useClerkAuth, useUser } from '@clerk/clerk-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function RoleBasedRedirect() {
	const { user, loading } = useAuth();
	const { user: clerkUser, isLoaded: clerkLoaded } = useUser();
	const { isSignedIn } = useClerkAuth();
	const [debugInfo, setDebugInfo] = useState<string[]>([]);

	const navigate = useNavigate();

	useEffect(() => {
		const debug = [
			`Auth loading: ${loading}`,
			`Clerk loaded: ${clerkLoaded}`,
			`Clerk signed in: ${isSignedIn}`,
			`Auth user: ${user ? 'exists' : 'null'}`,
			`Clerk user: ${clerkUser ? 'exists' : 'null'}`,
			`Current path: ${window.location.pathname}`,
			`User agent: ${
				navigator.userAgent.includes('Mobile') ? 'Mobile' : 'Desktop'
			}`,
		];
		setDebugInfo(debug);

		// Wait for both Clerk and Auth context to be loaded
		if (!loading && !clerkLoaded) {
			return;
		}

		if (!loading && clerkLoaded && !isSignedIn) {
			navigate('/', { replace: true });
			return;
		}

		if (!loading && clerkLoaded && isSignedIn && user) {
			const role = user.clerkRole;

			// Check if user has completed onboarding
			const onboardingCompleted = localStorage.getItem('onboarding_completed');

			// For new users, allow them to access their dashboard immediately
			// Onboarding can be completed later from within the dashboard
			if (!onboardingCompleted) {
				// Don't redirect to onboarding, let them access their dashboard
			}

			// Check if user is already on the correct page to prevent infinite loops
			const currentPath = window.location.pathname;

			// Navigate based on user role, but only if not already on the correct page
			switch (role) {
				case 'startup_unverified':
				case 'startup_verified':
					// Project users go to their startup dashboard by default
					// But allow them to access community dashboard if they navigate there directly
					if (currentPath.startsWith('/community')) {
						// Don't redirect, let them access the community dashboard
						return;
					}
					if (!currentPath.startsWith('/startup')) {
						navigate('/startup', { replace: true });
					}
					break;
				case 'admin':
					if (!currentPath.startsWith('/admin')) {
						navigate('/admin', { replace: true });
					}
					break;
				case 'community':
					if (!currentPath.startsWith('/community')) {
						navigate('/community', { replace: true });
					}
					break;
				default:
					console.warn('Unknown user role, redirecting to home:', role);
					if (currentPath !== '/') {
						navigate('/', { replace: true });
					}
					break;
			}
		} else if (!loading && clerkLoaded && isSignedIn && !user) {
			// Give it a bit more time for the auth context to sync
			setTimeout(() => {
				if (!user) {
					navigate('/', { replace: true });
				}
			}, 2000);
		}
	}, [user, loading, clerkUser, clerkLoaded, isSignedIn, navigate]);

	// Show loading while determining where to redirect
	return (
		<div className='flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900'>
			<div className='max-w-md text-center'>
				<div className='w-12 h-12 mx-auto mb-4 border-4 border-blue-500 rounded-full animate-spin border-t-transparent'></div>
				<h2 className='mb-2 text-xl font-semibold text-white'>Welcome!</h2>
				<p className='mb-4 text-gray-300'>Taking you to your dashboard...</p>

				{/* Debug information */}
				{debugInfo.length > 0 && (
					<div className='p-4 mt-6 text-left bg-gray-800 border border-gray-700 rounded-lg'>
						<h3 className='mb-2 text-sm font-medium text-gray-300'>
							Debug Info:
						</h3>
						<ul className='space-y-1 text-xs text-gray-400'>
							{debugInfo.map((info, index) => (
								<li key={index}>{info}</li>
							))}
						</ul>
					</div>
				)}
			</div>
		</div>
	);
}
