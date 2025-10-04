/** @format */

import { useAuth as useClerkAuth, useUser } from '@clerk/clerk-react';
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface ProtectedRouteProps {
	children: React.ReactNode;
	roles?: string[];
}

export function ProtectedRoute({ children, roles }: ProtectedRouteProps) {
	const { isLoaded, isSignedIn } = useClerkAuth();
	const { user: clerkUser } = useUser();
	const { user: authUser } = useAuth();

	// Show loading while Clerk is initializing
	if (!isLoaded) {
		return (
			<div className='flex items-center justify-center min-h-screen'>
				<div className='w-8 h-8 border-4 border-blue-500 rounded-full animate-spin border-t-transparent'></div>
			</div>
		);
	}

	// Redirect to sign in if not authenticated
	if (!isSignedIn || !clerkUser) {
		return <Navigate to='/auth/signin' replace />;
	}

	// Wait for auth context to sync - this is where our role information is stored
	if (!authUser) {
		return (
			<div className='flex items-center justify-center min-h-screen'>
				<div className='w-8 h-8 border-4 border-blue-500 rounded-full animate-spin border-t-transparent'></div>
			</div>
		);
	}

	const userClerkRole = authUser.clerkRole;

	// Check if user has required role
	if (roles && roles.length > 0) {
		let hasAccess = false;

		for (const requiredRole of roles) {
			if (
				requiredRole === 'startup_unverified' ||
				requiredRole === 'startup_verified'
			) {
				// Allow access if user has the specific startup role
				if (userClerkRole === requiredRole) {
					hasAccess = true;
					break;
				}
			} else if (requiredRole === userClerkRole) {
				hasAccess = true;
				break;
			}
		}

		if (!hasAccess) {
			// Redirect based on user's actual role
			switch (userClerkRole) {
				case 'startup_unverified':
				case 'startup_verified':
					return <Navigate to='/startup' replace />;
				case 'admin':
					return <Navigate to='/admin' replace />;
				case 'community':
					return <Navigate to='/community' replace />;
				default:
					return <Navigate to='/' replace />;
			}
		}
	}

	return <>{children}</>;
}
