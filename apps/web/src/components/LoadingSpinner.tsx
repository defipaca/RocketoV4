/** @format */

import { Rocket, TrendingUp } from 'lucide-react';

interface LoadingSpinnerProps {
	message?: string;
	size?: 'sm' | 'md' | 'lg';
	fullScreen?: boolean;
}

export function LoadingSpinner({
	message = 'Loading...',
	size = 'md',
	fullScreen = false,
}: LoadingSpinnerProps) {
	const sizeClasses = {
		sm: 'h-8 w-8',
		md: 'h-16 w-16',
		lg: 'h-24 w-24',
	};

	const rocketSizes = {
		sm: 'h-4 w-4',
		md: 'h-8 w-8',
		lg: 'h-12 w-12',
	};

	const containerClasses = fullScreen
		? 'min-h-screen flex items-center justify-center'
		: 'flex items-center justify-center p-8';

	return (
		<div className={containerClasses} style={{ backgroundColor: '#0B0B0B' }}>
			<div className='text-center'>
				{/* Animated rings with emerald theme */}
				<div className='relative inline-block mb-6'>
					{/* Outer ring with pulse */}
					<div className={`${sizeClasses[size]} relative`}>
						{/* Background glow effect - emerald */}
						<div
							className='absolute inset-0 rounded-full blur-2xl animate-pulse'
							style={{
								background: 'linear-gradient(90deg, #83EFAA, #00ffaa, #00ff55)',
								opacity: 0.2,
							}}></div>

						{/* Spinning outer ring - emerald gradient */}
						<div
							className='absolute inset-0 border-4 border-transparent rounded-full animate-spin'
							style={{
								borderTopColor: '#83EFAA',
								borderRightColor: '#00ffaa',
								boxShadow: '0 0 20px rgba(0, 255, 136, 0.4)',
							}}></div>

						{/* Spinning middle ring (opposite direction) - cyan accent */}
						<div
							className='absolute border-4 border-transparent rounded-full inset-2'
							style={{
								animation: 'spin 1.5s linear infinite reverse',
								borderBottomColor: '#22d3ee',
								borderLeftColor: '#06b6d4',
								boxShadow: '0 0 15px rgba(34, 211, 238, 0.3)',
							}}></div>

						{/* Inner glow ring - emerald to cyan gradient */}
						<div
							className='absolute rounded-full inset-4 animate-pulse'
							style={{
								background:
									'linear-gradient(135deg, rgba(0, 255, 136, 0.2), rgba(34, 211, 238, 0.2))',
							}}></div>

						{/* Rocket icon with emerald glow */}
						<div className='absolute inset-0 flex items-center justify-center'>
							<Rocket
								className={`${rocketSizes[size]}`}
								style={{
									color: '#83EFAA',
									filter: 'drop-shadow(0 0 12px rgba(0, 255, 136, 0.8))',
									animation: 'rocketFloat 2s ease-in-out infinite',
								}}
							/>
						</div>
					</div>
				</div>

				{/* Loading text with emerald gradient */}
				<div className='space-y-3'>
					<p
						className='text-base font-semibold animate-pulse'
						style={{
							background: 'linear-gradient(90deg, #83EFAA, #22d3ee, #60a5fa)',
							WebkitBackgroundClip: 'text',
							WebkitTextFillColor: 'transparent',
							backgroundClip: 'text',
						}}>
						{message}
					</p>

					{/* Loading dots animation - emerald theme */}
					<div className='flex justify-center space-x-1.5'>
						<div
							className='w-2 h-2 rounded-full animate-bounce'
							style={{
								backgroundColor: '#83EFAA',
								boxShadow: '0 0 8px rgba(0, 255, 136, 0.6)',
								animationDelay: '0ms',
							}}></div>
						<div
							className='w-2 h-2 rounded-full animate-bounce'
							style={{
								backgroundColor: '#00ffaa',
								boxShadow: '0 0 8px rgba(0, 255, 170, 0.6)',
								animationDelay: '150ms',
							}}></div>
						<div
							className='w-2 h-2 rounded-full animate-bounce'
							style={{
								backgroundColor: '#22d3ee',
								boxShadow: '0 0 8px rgba(34, 211, 238, 0.6)',
								animationDelay: '300ms',
							}}></div>
					</div>

					{/* Live indicator badge */}
					<div
						className='inline-flex items-center gap-2 px-4 py-2 mt-4 border rounded-full backdrop-blur-sm'
						style={{
							backgroundColor: 'rgba(11, 11, 11, 0.8)',
							borderColor: '#83EFAA',
							boxShadow: '0 0 15px rgba(0, 255, 136, 0.2)',
						}}>
						<div
							className='w-2 h-2 rounded-full animate-pulse'
							style={{
								backgroundColor: '#83EFAA',
								boxShadow: '0 0 10px #83EFAA',
							}}></div>
						<span
							className='text-xs font-semibold'
							style={{ color: '#83EFAA' }}>
							LOADING
						</span>
						<TrendingUp className='w-3 h-3' style={{ color: '#83EFAA' }} />
					</div>
				</div>

				{/* Custom CSS for smoother animations */}
				<style>{`
          @keyframes rocketFloat {
            0%, 100% { transform: translateY(0) scale(1) rotate(0deg); }
            50% { transform: translateY(-8px) scale(1.05) rotate(5deg); }
          }
        `}</style>
			</div>
		</div>
	);
}
