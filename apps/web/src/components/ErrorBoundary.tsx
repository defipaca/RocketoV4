/** @format */

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

interface Props {
	children: ReactNode;
	fallback?: ReactNode;
}

interface State {
	hasError: boolean;
	error?: Error;
	errorInfo?: ErrorInfo;
}

export class ErrorBoundary extends Component<Props, State> {
	public state: State = {
		hasError: false,
	};

	public static getDerivedStateFromError(error: Error): State {
		return { hasError: true, error };
	}

	public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
		console.error('ErrorBoundary caught an error:', error, errorInfo);
		this.setState({ error, errorInfo });
	}

	private handleReload = () => {
		window.location.reload();
	};

	private handleGoHome = () => {
		window.location.href = '/';
	};

	public render() {
		if (this.state.hasError) {
			if (this.props.fallback) {
				return this.props.fallback;
			}

			return (
				<div
					className='flex items-center justify-center min-h-screen p-4'
					style={{ backgroundColor: '#0B0B0B' }}>
					<div className='w-full max-w-md text-center'>
						{/* Icon Container */}
						<div className='mb-8'>
							<div
								className='flex items-center justify-center w-20 h-20 mx-auto mb-6 rounded-full'
								style={{
									background:
										'linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(220, 38, 38, 0.08))',
									border: '2px solid rgba(239, 68, 68, 0.3)',
								}}>
								<AlertTriangle className='w-10 h-10 text-red-400' />
							</div>

							<h1 className='mb-3 text-3xl font-bold text-white'>
								Oops! Something went wrong
							</h1>
							<p className='text-base leading-relaxed text-gray-400'>
								We encountered an unexpected error. Don't worry, our team has
								been notified and we're working on it.
							</p>
						</div>

						{/* Action Buttons */}
						<div className='space-y-3'>
							<button
								onClick={this.handleReload}
								className='flex items-center justify-center w-full gap-2 px-6 py-3 text-sm font-semibold transition-all duration-200 rounded-lg'
								style={{
									background:
										'linear-gradient(135deg, rgba(0, 255, 136, 0.1), rgba(0, 255, 170, 0.08))',
									color: '#83EFAA',
									border: '1px solid rgba(0, 255, 136, 0.3)',
								}}
								onMouseEnter={(e) => {
									e.currentTarget.style.background =
										'linear-gradient(135deg, rgba(0, 255, 136, 0.15), rgba(0, 255, 170, 0.12))';
									e.currentTarget.style.borderColor = 'rgba(0, 255, 136, 0.5)';
								}}
								onMouseLeave={(e) => {
									e.currentTarget.style.background =
										'linear-gradient(135deg, rgba(0, 255, 136, 0.1), rgba(0, 255, 170, 0.08))';
									e.currentTarget.style.borderColor = 'rgba(0, 255, 136, 0.3)';
								}}>
								<RefreshCw className='w-4 h-4' />
								Try Again
							</button>

							<button
								onClick={this.handleGoHome}
								className='flex items-center justify-center w-full gap-2 px-6 py-3 text-sm font-semibold text-gray-400 transition-all duration-200 border rounded-lg bg-gray-800/60 border-gray-700/50 hover:bg-gray-800 hover:border-gray-600/60 hover:text-gray-300'>
								<Home className='w-4 h-4' />
								Go Home
							</button>
						</div>

						{/* Error details for development */}
						{import.meta.env.DEV && this.state.error && (
							<details className='mt-8 text-left'>
								<summary className='text-sm text-gray-500 transition-colors cursor-pointer hover:text-gray-300'>
									Error Details (Development Only)
								</summary>
								<div className='p-4 mt-4 border rounded-lg bg-gray-800/60 border-gray-700/50'>
									<pre className='overflow-auto text-xs leading-relaxed text-red-400'>
										{this.state.error.toString()}
										{this.state.errorInfo?.componentStack}
									</pre>
								</div>
							</details>
						)}
					</div>
				</div>
			);
		}

		return this.props.children;
	}
}
