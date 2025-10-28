/** @format */

import { referralsService } from '@rocketo/data';
import type { Referral, ReferralStats } from '@rocketo/domain';
import {
	Badge,
	Card,
	CardContent,
	CardHeader,
	ReferralCard,
	useNotificationContext,
} from '@rocketo/ui';
import {
	ArrowLeft,
	Award,
	CheckCircle,
	Gift,
	Star,
	Target,
	TrendingUp,
	Users,
	Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SEOConfigs, SEOHead } from '../../components/SEOHead';
import { useAuth } from '../../contexts/AuthContext';

export function ReferralPage() {
	const { user } = useAuth();
	const navigate = useNavigate();
	const { showError } = useNotificationContext();
	const [referralStats, setReferralStats] = useState<ReferralStats | null>(
		null
	);
	const [referrals, setReferrals] = useState<Referral[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		if (user) {
			// Set immediate fallback code first
			const immediateCode = generateSimpleReferralCode(user.id);

			setReferralStats({
				referralCode: immediateCode,
				clicks: 0,
				successfulReferrals: 0,
				totalReferrals: 0,
				totalPointsEarned: 0,
				codeActive: true,
			});

			// Then try to load real data
			loadReferralData();
		}
	}, [user]);

	const generateSimpleReferralCode = (userId: string): string => {
		// Create a simple, reliable referral code from user ID
		const cleanId = userId.replace(/[^a-zA-Z0-9]/g, '');
		const lastPart = cleanId.slice(-8).toUpperCase();
		return `REF${lastPart}`;
	};

	const loadReferralData = async () => {
		if (!user) return;

		try {
			setLoading(true);

			// First, try the database approach
			try {
				const [stats, userReferrals] = await Promise.all([
					referralsService.getReferralStats(user.id),
					referralsService.getUserReferrals(user.id),
				]);

				// Ensure we always have a valid referral code
				const finalCode =
					stats.referralCode || generateSimpleReferralCode(user.id);

				setReferralStats({
					...stats,
					referralCode: finalCode,
				});
				setReferrals(userReferrals);
				return;
			} catch (dbError) {
				console.warn('⚠️ Database referral functions not available:', dbError);
			}

			// Database failed, but we already have immediate code set
			// Don't override the immediate code we already set
		} catch (error) {
			console.error('Failed to load any referral data:', error);
			// Don't override - we already set immediate code
		} finally {
			setLoading(false);
		}
	};

	if (!user) {
		return (
			<div
				className='relative w-full min-h-screen px-4 py-8'
				style={{ backgroundColor: '#0B0B0B' }}>
				{/* Animated Background */}
				<div className='absolute inset-0 overflow-hidden pointer-events-none'>
					<div
						className='absolute rounded-full -top-40 -right-40 w-80 h-80 blur-3xl animate-cosmic-float'
						style={{
							background: 'linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)',
							opacity: 0.08,
						}}></div>
				</div>

				<div className='relative z-10 flex items-center justify-center min-h-screen'>
					<div className='text-center'>
						<div
							className='flex items-center justify-center w-16 h-16 mx-auto mb-6 rounded-full'
							style={{
								background: 'linear-gradient(135deg, #83EFAA, #83EFAA)',
							}}>
							<Gift className='w-8 h-8 text-black' />
						</div>
						<h1 className='mb-4 text-3xl font-bold text-transparent bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text'>
							Sign In Required
						</h1>
						<p className='mb-8 text-lg text-gray-300'>
							Please sign in to access your referral dashboard.
						</p>
						<button
							onClick={() => navigate('/auth/signin')}
							className='inline-flex items-center gap-2 px-6 py-3 font-bold transition-all duration-200 rounded-lg'
							style={{
								background: 'linear-gradient(135deg, #83EFAA, #83EFAA)',
								color: '#000',
								boxShadow: '0 2px 10px rgba(0, 255, 136, 0.3)',
							}}
							onMouseEnter={(e) => {
								e.currentTarget.style.boxShadow =
									'0 4px 20px rgba(0, 255, 136, 0.5)';
								e.currentTarget.style.transform = 'scale(1.05)';
							}}
							onMouseLeave={(e) => {
								e.currentTarget.style.boxShadow =
									'0 2px 10px rgba(0, 255, 136, 0.3)';
								e.currentTarget.style.transform = 'scale(1)';
							}}>
							<Zap className='w-5 h-5' />
							Sign In
						</button>
					</div>
				</div>
			</div>
		);
	}

	if (loading) {
		return (
			<div
				className='relative w-full min-h-screen px-4 py-8'
				style={{ backgroundColor: '#0B0B0B' }}>
				{/* Animated Background */}
				<div className='absolute inset-0 overflow-hidden pointer-events-none'>
					<div
						className='absolute rounded-full -top-40 -right-40 w-80 h-80 blur-3xl animate-cosmic-float'
						style={{
							background: 'linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)',
							opacity: 0.08,
						}}></div>
					<div
						className='absolute rounded-full -bottom-40 -left-40 w-80 h-80 blur-3xl animate-cosmic-float'
						style={{
							background: 'linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)',
							opacity: 0.06,
							animationDelay: '1s',
						}}></div>
				</div>

				<div className='relative z-10 flex items-center justify-center min-h-screen'>
					<div className='text-center'>
						<div
							className='w-12 h-12 mx-auto mb-4 border-4 rounded-full animate-spin border-t-transparent'
							style={{ borderColor: '#83EFAA' }}></div>
						<p className='text-gray-400'>Loading your referral dashboard...</p>
					</div>
				</div>
			</div>
		);
	}

	return (
		<>
			<SEOHead {...SEOConfigs.browse} />
			<div
				className='transition-all duration-500'
				style={{ backgroundColor: '#0B0B0B' }}>
				{/* Hero Section */}
				<section className='relative py-12 overflow-hidden lg:py-20'>
					{/* Animated Background */}
					<div className='absolute inset-0 overflow-hidden'>
						<div
							className='absolute rounded-full -top-40 -right-40 w-80 h-80 blur-3xl animate-cosmic-float'
							style={{
								background: 'linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)',
								opacity: 0.15,
							}}></div>
						<div
							className='absolute rounded-full -top-40 -left-40 w-80 h-80 blur-3xl animate-cosmic-float'
							style={{
								background: 'linear-gradient(90deg, #83EFAA, #83EFAA, #83EFAA)',
								opacity: 0.12,
								animationDelay: '1s',
							}}></div>
					</div>

					<div className='relative px-4 mx-auto max-w-7xl sm:px-6 lg:px-8'>
						{/* Header */}
						<div className='mb-8'>
							<button
								onClick={() => navigate('/community')}
								className='inline-flex items-center px-4 py-2 mb-6 text-sm font-semibold transition-all duration-200 border rounded-lg group'
								style={{
									color: '#83EFAA',
									borderColor: 'rgba(0, 255, 136, 0.3)',
									backgroundColor: 'rgba(0, 255, 136, 0.05)',
								}}
								onMouseEnter={(e) => {
									e.currentTarget.style.borderColor = 'rgba(0, 255, 136, 0.5)';
									e.currentTarget.style.backgroundColor =
										'rgba(0, 255, 136, 0.1)';
								}}
								onMouseLeave={(e) => {
									e.currentTarget.style.borderColor = 'rgba(0, 255, 136, 0.3)';
									e.currentTarget.style.backgroundColor =
										'rgba(0, 255, 136, 0.05)';
								}}>
								<ArrowLeft className='w-4 h-4 mr-2 transition-transform duration-300 group-hover:-translate-x-1' />
								Back to Dashboard
							</button>

							<div className='mb-8 text-center'>
								<h1 className='flex items-center justify-center gap-3 mb-4 text-4xl font-black lg:text-5xl'>
									<div
										className='flex items-center justify-center w-12 h-12 rounded-xl'
										style={{
											background: 'linear-gradient(135deg, #83EFAA, #83EFAA)',
										}}>
										<Gift className='text-black w-7 h-7' />
									</div>
									<span className='text-transparent bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text'>
										Referral Program
									</span>
								</h1>
								<p className='max-w-2xl mx-auto mb-6 text-lg leading-relaxed text-gray-300 lg:text-xl'>
									Invite friends and earn{' '}
									<span className='font-semibold text-emerald-400'>
										500 points
									</span>{' '}
									for each successful referral!
								</p>

								{/* Stats Overview */}
								{referralStats && (
									<div className='grid max-w-2xl grid-cols-3 gap-6 mx-auto mb-8'>
										<div className='text-center group'>
											<div
												className='mb-2 text-2xl font-bold text-white transition-colors duration-200 sm:text-3xl'
												style={{
													color: '#83EFAA',
												}}>
												{referralStats.successfulReferrals}
											</div>
											<div className='text-xs font-medium text-gray-400 sm:text-sm'>
												Successful Referrals
											</div>
										</div>

										<div className='text-center border-l border-r border-gray-700 group'>
											<div
												className='mb-2 text-2xl font-bold text-white transition-colors duration-200 sm:text-3xl'
												style={{
													color: '#83EFAA',
												}}>
												{referralStats.totalPointsEarned.toLocaleString()}
											</div>
											<div className='text-xs font-medium text-gray-400 sm:text-sm'>
												Points Earned
											</div>
										</div>

										<div className='text-center group'>
											<div
												className='mb-2 text-2xl font-bold text-white transition-colors duration-200 sm:text-3xl'
												style={{
													color: '#83EFAA',
												}}>
												{referralStats.clicks}
											</div>
											<div className='text-xs font-medium text-gray-400 sm:text-sm'>
												Link Clicks
											</div>
										</div>
									</div>
								)}
							</div>
						</div>
					</div>
				</section>

				{/* Main Content */}
				<section className='relative pb-12 overflow-hidden lg:pb-20'>
					{/* Background Elements */}
					<div className='absolute inset-0 overflow-hidden'>
						<div
							className='absolute rounded-full top-1/4 -left-40 w-96 h-96 blur-3xl'
							style={{
								background:
									'linear-gradient(135deg, rgba(0, 255, 136, 0.08), rgba(0, 255, 170, 0.06), rgba(0, 255, 85, 0.04))',
							}}></div>
						<div
							className='absolute rounded-full top-1/3 -right-40 w-96 h-96 blur-3xl'
							style={{
								background:
									'linear-gradient(225deg, rgba(0, 255, 170, 0.08), rgba(0, 255, 136, 0.06), rgba(0, 255, 85, 0.04))',
							}}></div>
					</div>

					<div className='relative px-4 mx-auto max-w-7xl sm:px-6 lg:px-8'>
						<div className='grid gap-8 lg:grid-cols-2'>
							{/* Referral Card */}
							<div>
								{referralStats ? (
									<ReferralCard
										referralCode={referralStats.referralCode}
										stats={{
											clicks: referralStats.clicks,
											successfulReferrals: referralStats.successfulReferrals,
											totalPointsEarned: referralStats.totalPointsEarned,
										}}
										onRefresh={loadReferralData}
										onError={showError}
									/>
								) : (
									<Card className='bg-gradient-to-br from-purple-900/20 to-blue-900/20 border-purple-500/30'>
										<CardContent className='p-8 text-center'>
											<div className='w-8 h-8 mx-auto mb-4 border-4 border-purple-500 rounded-full animate-spin border-t-transparent'></div>
											<p className='text-gray-300'>
												Setting up your referral dashboard...
											</p>
											<p className='mt-2 text-sm text-gray-400'>
												This may take a moment if you're accessing it for the
												first time.
											</p>
										</CardContent>
									</Card>
								)}
							</div>

							{/* Referral History */}
							<div>
								<Card className='bg-gray-800/60 backdrop-blur-md border-gray-700/50 rounded-2xl'>
									<CardHeader>
										<div className='flex items-center gap-3'>
											<div className='flex items-center justify-center w-10 h-10 rounded-lg bg-blue-500/10'>
												<Users className='w-6 h-6 text-blue-400' />
											</div>
											<div>
												<h3 className='text-xl font-bold text-white'>
													Referral History
												</h3>
												<p className='text-sm text-gray-400'>
													Your successful referrals
												</p>
											</div>
										</div>
									</CardHeader>

									<CardContent>
										{referrals.length === 0 ? (
											<div className='py-8 text-center'>
												<Users className='w-12 h-12 mx-auto mb-4 text-gray-400' />
												<p className='mb-2 text-gray-300'>No referrals yet</p>
												<p className='text-sm text-gray-400'>
													Share your referral link to start earning points!
												</p>
											</div>
										) : (
											<div className='space-y-4'>
												{referrals.slice(0, 10).map((referral) => (
													<div
														key={referral.id}
														className='flex items-center justify-between p-4 transition-colors duration-200 border border-gray-600 rounded-lg bg-gray-700/50 hover:border-blue-500/30'>
														<div className='flex items-center gap-3'>
															<div className='flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-r from-secondary-600 to-primary-600'>
																<Users className='w-5 h-5 text-white' />
															</div>
															<div>
																<div className='font-medium text-white'>
																	User {referral.referredUserId.substring(0, 8)}
																	...
																</div>
																<div className='text-sm text-gray-400'>
																	{referral.completedAt?.toLocaleDateString() ||
																		'Pending'}
																</div>
															</div>
														</div>
														<div className='text-right'>
															<Badge
																variant={
																	referral.status === 'completed'
																		? 'success'
																		: 'warning'
																}>
																{referral.status}
															</Badge>
															{referral.status === 'completed' && (
																<div className='mt-1 text-sm font-bold text-emerald-400'>
																	+{referral.referrerRewardPoints} pts
																</div>
															)}
														</div>
													</div>
												))}
											</div>
										)}
									</CardContent>
								</Card>
							</div>
						</div>

						{/* Referral Tips */}
						<Card className='mt-8 overflow-hidden border rounded-2xl bg-gray-800/60 backdrop-blur-md border-gray-700/50'>
							<CardContent className='p-8'>
								<div className='flex items-center gap-3 mb-6'>
									<div
										className='flex items-center justify-center w-12 h-12 rounded-xl'
										style={{
											background: 'linear-gradient(135deg, #83EFAA, #83EFAA)',
										}}>
										<TrendingUp className='w-6 h-6 text-black' />
									</div>
									<div>
										<h2
											className='text-xl font-bold'
											style={{ color: '#83EFAA' }}>
											Maximize Your Referrals
										</h2>
										<p className='text-sm text-gray-300'>
											Tips and strategies to grow your referral network
										</p>
									</div>
								</div>

								<div className='grid gap-6 md:grid-cols-2'>
									<div>
										<h4
											className='flex items-center gap-2 mb-3 font-semibold text-white'
											style={{ color: '#83EFAA' }}>
											<Target className='w-5 h-5' />
											Best Practices
										</h4>
										<ul className='space-y-2 text-sm text-gray-300'>
											<li className='flex items-start gap-2'>
												<CheckCircle
													className='w-4 h-4 mt-0.5'
													style={{ color: '#83EFAA' }}
												/>
												<span>
													Share with friends interested in startups and tech
												</span>
											</li>
											<li className='flex items-start gap-2'>
												<CheckCircle
													className='w-4 h-4 mt-0.5'
													style={{ color: '#83EFAA' }}
												/>
												<span>Post in relevant Discord/Slack communities</span>
											</li>
											<li className='flex items-start gap-2'>
												<CheckCircle
													className='w-4 h-4 mt-0.5'
													style={{ color: '#83EFAA' }}
												/>
												<span>
													Share on social media with context about Rocketo
												</span>
											</li>
											<li className='flex items-start gap-2'>
												<CheckCircle
													className='w-4 h-4 mt-0.5'
													style={{ color: '#83EFAA' }}
												/>
												<span>
													Explain the value: earn points by helping startups
												</span>
											</li>
										</ul>
									</div>

									<div>
										<h4
											className='flex items-center gap-2 mb-3 font-semibold text-white'
											style={{ color: '#83EFAA' }}>
											<Award className='w-5 h-5' />
											Reward Structure
										</h4>
										<div className='space-y-3'>
											<div
												className='flex items-center justify-between p-3 border rounded-lg'
												style={{ borderColor: 'rgba(0, 255, 136, 0.1)' }}>
												<div className='flex items-center gap-2'>
													<Star
														className='w-4 h-4'
														style={{ color: '#83EFAA' }}
													/>
													<span className='text-gray-300'>You earn</span>
												</div>
												<span className='font-bold text-emerald-400'>
													500 points
												</span>
											</div>
											<div
												className='flex items-center justify-between p-3 border rounded-lg'
												style={{ borderColor: 'rgba(0, 255, 136, 0.1)' }}>
												<div className='flex items-center gap-2'>
													<Gift
														className='w-4 h-4'
														style={{ color: '#83EFAA' }}
													/>
													<span className='text-gray-300'>They earn</span>
												</div>
												<span className='font-bold text-blue-400'>
													250 points
												</span>
											</div>
											<div className='text-sm text-center text-gray-400'>
												Points are awarded instantly when they sign up!
											</div>
										</div>
									</div>
								</div>
							</CardContent>
						</Card>
					</div>
				</section>
			</div>
		</>
	);
}
