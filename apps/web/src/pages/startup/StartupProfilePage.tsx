/** @format */

import { campaignsService, profilesService } from '@rocketo/data';
import type { Campaign, StartupProfile } from '@rocketo/domain';
import { Button, Card, CardContent } from '@rocketo/ui';
import {
	ArrowLeft,
	Building,
	ExternalLink,
	Award,
	Calendar,
	Target,
	CheckCircle2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export function StartupProfilePage() {
	const { id } = useParams<{ id: string }>();
	const { user } = useAuth();
	const navigate = useNavigate();
	const [startup, setStartup] = useState<StartupProfile | null>(null);
	const [campaigns, setCampaigns] = useState<Campaign[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		if (id) {
			loadStartupData();
		}
	}, [id]);

	const loadStartupData = async () => {
		if (!id) return;

		try {
			const [startupData, campaignsData] = await Promise.all([
				profilesService.getStartup(id),
				campaignsService.listByStartup(id),
			]);

			setStartup(startupData);
			setCampaigns(campaignsData || []);
		} catch (error) {
			console.error('Failed to load startup data:', error);
		} finally {
			setLoading(false);
		}
	};

	const handleViewQuest = (campaignId: string) => {
		if (user) {
			navigate(`/community/project/${campaignId}`);
		} else {
			navigate(`/browse/quest/${campaignId}`);
		}
	};

	if (loading) {
		return (
			<div className='flex items-center justify-center min-h-screen bg-gray-900'>
				<div className='w-8 h-8 border-4 border-blue-500 rounded-full animate-spin border-t-transparent'></div>
			</div>
		);
	}

	if (!startup) {
		return (
			<div className='max-w-4xl min-h-screen px-4 py-12 mx-auto text-center bg-gray-900'>
				<h1 className='mb-4 text-2xl font-bold text-white'>
					Startup Not Found
				</h1>
				<Button onClick={() => navigate(user ? '/community' : '/browse')}>
					Back to {user ? 'Campaigns' : 'Browse'}
				</Button>
			</div>
		);
	}

	return (
		<div className='w-full min-h-screen px-4 py-8 mx-auto sm:px-6 lg:px-8 bg-gradient-to-br from-gray-900 via-gray-800 to-black'>
			{/* Animated Background */}
			<div className='absolute inset-0 overflow-hidden pointer-events-none'>
				<div className='absolute rounded-full -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-secondary-500/10 to-accent-500/10 blur-3xl animate-pulse'></div>
				<div
					className='absolute rounded-full -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-cyan-500/10 to-emerald-500/10 blur-3xl animate-pulse'
					style={{ animationDelay: '1s' }}></div>
			</div>

			<div className='relative z-10 max-w-6xl mx-auto'>
				<div className='flex items-center justify-between mb-8'>
					<Button
						variant='ghost'
						onClick={() => navigate(user ? '/community' : '/browse')}
						className='text-gray-300 transition-all duration-300 hover:text-white group'>
						<ArrowLeft className='w-4 h-4 mr-2 transition-transform duration-300 group-hover:-translate-x-1' />
						Back to {user ? 'Campaigns' : 'Browse'}
					</Button>
				</div>

				{/* Startup Profile Header */}
				<Card className='mb-8 transition-all duration-300 shadow-lg bg-gradient-to-br from-gray-800/80 to-emerald-900/20 border-emerald-500/30 hover:shadow-emerald-500/25'>
					<CardContent className='p-8'>
						<div className='flex items-start gap-6'>
							<div className='flex items-center justify-center w-24 h-24 shadow-lg bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-2xl'>
								{startup.logoUrl ? (
									<img
										src={startup.logoUrl}
										alt={`${startup.name} logo`}
										className='object-cover w-16 h-16 rounded-xl'
									/>
								) : (
									<Building className='w-12 h-12 text-white' />
								)}
							</div>
							<div className='flex-1'>
								<div className='flex items-center gap-3 mb-2'>
									<h1 className='text-4xl font-black text-white'>
										{startup.name}
									</h1>
									{startup.status === 'verified' && (
										<span className='flex items-center gap-1 px-3 py-1 text-sm font-medium text-white rounded-full bg-emerald-600'>
											<CheckCircle2 className='w-4 h-4' />
											<span>Verified Startup</span>
										</span>
									)}
								</div>

								{startup.description && (
									<p className='mb-4 text-xl leading-relaxed text-gray-300'>
										{startup.description}
									</p>
								)}

								<div className='flex items-center gap-4'>
									{startup.website && (
										<a
											href={startup.website}
											target='_blank'
											rel='noopener noreferrer'
											className='flex items-center gap-2 px-4 py-2 text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700'>
											<ExternalLink className='w-4 h-4' />
											Visit Website
										</a>
									)}
									<div className='text-sm text-gray-400'>
										Joined {startup.createdAt.toLocaleDateString()}
									</div>
								</div>
							</div>
						</div>
					</CardContent>
				</Card>

				{/* Campaigns Section */}
				<div className='mb-8'>
					<div className='flex items-center gap-3 mb-6'>
						<div className='flex items-center justify-center w-12 h-12 bg-gradient-to-r from-secondary-500 to-accent-500 rounded-xl'>
							<Target className='w-6 h-6 text-white' />
						</div>
						<div>
							<h2 className='text-3xl font-black text-white'>Active Quests</h2>
							<p className='text-sm text-purple-300'>
								Complete quests from {startup.name} and earn rewards!
							</p>
						</div>
					</div>

					{campaigns.length === 0 ? (
						<Card className='bg-gray-800 border-gray-700'>
							<CardContent className='p-8 text-center'>
								<div className='mb-4 text-gray-400'>
									<Award className='w-12 h-12 mx-auto mb-4' />
									<h3 className='mb-2 text-lg font-semibold text-white'>
										No Active Quests
									</h3>
									<p>
										This startup doesn't have any active quests at the moment.
										Check back later!
									</p>
								</div>
							</CardContent>
						</Card>
					) : (
						<div className='space-y-4'>
							{campaigns.map((campaign, index) => (
								<div
									key={campaign.id}
									className='group cursor-pointer transform transition-all duration-300 hover:scale-[1.02]'
									onClick={() => handleViewQuest(campaign.id)}>
									<div className='p-6 transition-all duration-300 border bg-gradient-to-r from-gray-800/60 to-gray-900/60 backdrop-blur-sm rounded-2xl border-gray-700/50 hover:border-purple-500/50 hover:shadow-2xl hover:shadow-purple-500/10'>
										<div className='flex items-center gap-4'>
											{/* Quest Number */}
											<div className='flex-shrink-0'>
												<div className='flex items-center justify-center w-12 h-12 text-lg font-black text-white transition-transform duration-300 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl group-hover:scale-110'>
													#{index + 1}
												</div>
											</div>

											{/* Quest Content */}
											<div className='flex-1 min-w-0'>
												<div className='flex items-start justify-between mb-2'>
													<div className='flex-1'>
														<h3 className='flex items-center gap-2 mb-1 text-xl font-bold text-white transition-colors group-hover:text-purple-400 line-clamp-1'>
															<Target className='w-5 h-5 text-purple-400' />
															{campaign.title}
														</h3>
														<p className='mb-3 text-sm text-gray-300 line-clamp-2'>
															{campaign.summary}
														</p>
													</div>
													<div className='flex items-center gap-2'>
														<div
															className={`w-3 h-3 rounded-full ${
																campaign.budgetPoints <= 1000
																	? 'bg-green-400'
																	: campaign.budgetPoints <= 3000
																	? 'bg-yellow-400'
																	: 'bg-red-400'
															} animate-pulse`}></div>
														<span className='text-xs font-medium tracking-wide text-gray-400 uppercase'>
															{campaign.budgetPoints <= 1000
																? 'Easy'
																: campaign.budgetPoints <= 3000
																? 'Medium'
																: 'Hard'}
														</span>
													</div>
												</div>

												<div className='flex items-center justify-between'>
													<div className='flex items-center gap-4 text-sm text-gray-400'>
														<div className='flex items-center gap-1'>
															<Award className='w-4 h-4 text-yellow-400' />
															<span className='font-bold text-yellow-400'>
																{campaign.budgetPoints.toLocaleString()} pts
															</span>
														</div>
														<div className='flex items-center gap-1'>
															<Calendar className='w-4 h-4 text-blue-400' />
															<span>
																{campaign.createdAt.toLocaleDateString()}
															</span>
														</div>
													</div>
													<div className='text-right'>
														<div className='text-sm font-bold text-purple-400 group-hover:animate-pulse'>
															VIEW QUEST →
														</div>
													</div>
												</div>
											</div>
										</div>

										{/* Hover Effect */}
										<div className='absolute inset-0 transition-opacity duration-300 opacity-0 bg-gradient-to-r from-purple-500/5 to-pink-500/5 rounded-2xl group-hover:opacity-100'></div>
									</div>
								</div>
							))}
						</div>
					)}
				</div>

				{/* Call to Action */}
				{!user && (
					<Card className='border-blue-700 bg-gradient-to-r from-blue-900/20 to-emerald-900/20'>
						<CardContent className='p-6 text-center'>
							<h3 className='mb-2 text-lg font-semibold text-white'>
								Want to Complete These Quests?
							</h3>
							<p className='mb-4 text-gray-300'>
								Join our community to participate in quests from {startup.name}{' '}
								and earn valuable rewards!
							</p>
							<div className='flex justify-center gap-3'>
								<Button onClick={() => navigate('/auth/signup')}>
									Join Community
								</Button>
								<Button
									variant='outline'
									onClick={() => navigate('/rewards')}
									className='font-semibold text-white'>
									View Rewards
								</Button>
							</div>
						</CardContent>
					</Card>
				)}
			</div>
		</div>
	);
}
