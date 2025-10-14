/** @format */

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export const NotFoundPage: React.FC = () => {
	const navigate = useNavigate();
	const { isAuthenticated, userRole } = useAuth();

	const handleGoHome = () => {
		if (isAuthenticated) {
			// Redirect based on user role
			if (userRole === 'admin') {
				navigate('/admin');
			} else if (
				userRole === 'startup_unverified' ||
				userRole === 'startup_verified'
			) {
				navigate('/startup');
			} else {
				navigate('/community');
			}
		} else {
			navigate('/');
		}
	};

	return (
		<div className='flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900'>
			<div className='max-w-2xl px-6 py-12 text-center'>
				{/* 404 Illustration */}
				<div className='mb-8'>
					<div className='relative inline-block'>
						<h1 className='text-9xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400'>
							404
						</h1>
						<div className='absolute inset-0 blur-3xl opacity-30 bg-gradient-to-r from-blue-400 to-emerald-400'></div>
					</div>
				</div>

				{/* Message */}
				<div className='mb-8 space-y-4'>
					<h2 className='text-3xl font-bold text-white'>
						Page Not Found
					</h2>
					<p className='text-xl text-slate-300'>
						Oops! The page you're looking for doesn't exist or has been moved.
					</p>
				</div>

				{/* Action Buttons */}
				<div className='flex flex-col items-center justify-center gap-4 sm:flex-row'>
					<button
						onClick={handleGoHome}
						className='px-8 py-3 text-lg font-semibold text-white transition-all duration-300 rounded-lg shadow-lg bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 hover:scale-105'>
						Go to Dashboard
					</button>

					<button
						onClick={() => navigate(-1)}
						className='px-8 py-3 text-lg font-semibold text-white transition-all duration-300 border-2 border-blue-400 rounded-lg hover:bg-blue-400/10 hover:scale-105'>
						Go Back
					</button>
				</div>

				{/* Helpful Links */}
				<div className='mt-12'>
					<p className='mb-4 text-sm text-slate-400'>
						Here are some helpful links:
					</p>
					<div className='flex flex-wrap justify-center gap-4'>
						<Link
							to='/'
							className='text-blue-400 transition-colors hover:text-blue-300 hover:underline'>
							Home
						</Link>
						<Link
							to='/browse'
							className='text-blue-400 transition-colors hover:text-blue-300 hover:underline'>
							Browse Quests
						</Link>
						{isAuthenticated ? (
							<>
								<Link
									to='/profile'
									className='text-blue-400 transition-colors hover:text-blue-300 hover:underline'>
									Profile
								</Link>
								<Link
									to='/settings'
									className='text-blue-400 transition-colors hover:text-blue-300 hover:underline'>
									Settings
								</Link>
							</>
						) : (
							<Link
								to='/auth/signin'
								className='text-blue-400 transition-colors hover:text-blue-300 hover:underline'>
								Sign In
							</Link>
						)}
					</div>
				</div>

				{/* Error Code */}
				<div className='mt-8 text-xs text-slate-500'>
					Error Code: 404 - Resource Not Found
				</div>
			</div>
		</div>
	);
};

