/** @format */

import { profilesService } from '@rocketo/data';
import type { CreateStartupProfileInput } from '@rocketo/domain';
import { Input } from '@rocketo/ui';
import {
	ArrowLeft,
	Building,
	CheckCircle,
	FileText,
	Globe,
	Image,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { storageService } from '@rocketo/services';
import React, { useState } from 'react';

export function CreateStartupProfilePage() {
	const { user } = useAuth();
	const navigate = useNavigate();
	const [loading, setLoading] = useState(false);
	const [step, setStep] = useState<'form' | 'success'>('form');
	const [formData, setFormData] = useState<CreateStartupProfileInput>({
		name: '',
		logoUrl: '',
		website: 'https://www.',
		description: '',
		industry: '',
	});
	const [errors, setErrors] = useState<Partial<CreateStartupProfileInput>>({});
	const [logoFile, setLogoFile] = useState<File | null>(null);
	const [createdProfile, setCreatedProfile] = useState<any>(null);

	// Check for existing profile on mount
	React.useEffect(() => {
		const checkExistingProfile = async () => {
			if (!user) return;

			try {
				const existingProfile = await profilesService.getStartupByOwner(
					user.id
				);
				if (existingProfile) {
					console.log('User already has a profile, redirecting to dashboard');
					navigate('/startup');
					return;
				}
			} catch (error) {
				console.log('No existing profile found, allowing creation');
				// This is expected for new users
			}
		};

		checkExistingProfile();
	}, [user, navigate]);

	const validateForm = (): boolean => {
		const newErrors: Partial<CreateStartupProfileInput> = {};

		if (!formData.name.trim()) {
			newErrors.name = 'Project name is required';
		}

		if (!formData.industry) {
			newErrors.industry = 'Please select an industry';
		}

		if (formData.website && !isValidUrl(formData.website)) {
			newErrors.website = 'Please enter a valid URL';
		}

		if (formData.logoUrl && !isValidUrl(formData.logoUrl)) {
			newErrors.logoUrl = 'Please enter a valid image URL';
		}

		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	};

	const isValidUrl = (url: string): boolean => {
		try {
			new URL(url);
			return true;
		} catch {
			return false;
		}
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!user || !validateForm()) return;

		setLoading(true);
		try {
			let logoUrl = formData.logoUrl;
			if (logoFile) {
				console.log('Starting logo upload...', {
					fileName: logoFile.name,
					size: logoFile.size,
				});
				const ext = logoFile.name.split('.').pop()?.toLowerCase() || 'png';
				const path = `${user.id}-${Date.now()}.${ext}`;
				console.log('Upload path:', path);
				logoUrl = await storageService.uploadFile(logoFile, path);
				console.log('Upload successful, logo URL:', logoUrl);
			}

			const createdProfile = await profilesService.requestStartupVerification(
				{ ...formData, logoUrl },
				user.id
			);

			// Store the created profile to pass to dashboard
			setCreatedProfile(createdProfile);
			setStep('success');
		} catch (error: any) {
			console.error('Failed to create profile:', error);

			// Show error notification instead of alert
			const notification = document.createElement('div');
			notification.className =
				'fixed z-50 max-w-md px-6 py-3 text-white bg-red-600 rounded-lg shadow-lg top-4 right-4';
			notification.innerHTML = `
        <div class="flex items-center gap-2">
          <span class="text-lg">⚠️</span>
          <span>Failed to create profile: ${
						error.message || 'Unknown error'
					}</span>
        </div>
      `;
			document.body.appendChild(notification);

			setTimeout(() => {
				if (notification.parentNode) {
					notification.parentNode.removeChild(notification);
				}
			}, 5000);
		} finally {
			setLoading(false);
		}
	};

	const updateFormData = (
		field: keyof CreateStartupProfileInput,
		value: string
	) => {
		setFormData((prev) => ({ ...prev, [field]: value }));
		// Clear error when user starts typing
		if (errors[field]) {
			setErrors((prev) => ({ ...prev, [field]: undefined }));
		}
	};

	const handleWebsiteChange = (value: string) => {
		// If user pastes a full URL, use it as is
		if (value.startsWith('http://') || value.startsWith('https://')) {
			setFormData((prev) => ({ ...prev, website: value }));
			return;
		}

		// If user clears the field, keep it empty
		if (value === '') {
			setFormData((prev) => ({ ...prev, website: '' }));
			return;
		}

		// If user enters just a domain, add https:// prefix (without www)
		if (!value.includes('://')) {
			setFormData((prev) => ({ ...prev, website: 'https://' + value }));
			return;
		}

		// Normal update for other cases
		setFormData((prev) => ({ ...prev, website: value }));
	};

	const handleBack = () => {
		navigate('/startup');
	};

	const handleContinue = () => {
		navigate('/startup', {
			state: { createdProfile },
		});
	};

	if (step === 'success') {
		return (
			<div
				className='relative w-full min-h-screen px-4 py-8 mx-auto sm:px-6 lg:px-8'
				style={{ backgroundColor: '#0B0B0B' }}>
				{/* Animated Background */}
				<div className='absolute inset-0 overflow-hidden pointer-events-none'>
					<div
						className='absolute rounded-full -top-40 -right-40 w-80 h-80 blur-3xl animate-cosmic-float'
						style={{
							background: 'linear-gradient(90deg, #83EFAA, #00ffaa, #00ff55)',
							opacity: 0.08,
						}}></div>
					<div
						className='absolute rounded-full -bottom-40 -left-40 w-80 h-80 blur-3xl animate-cosmic-float'
						style={{
							background: 'linear-gradient(90deg, #83EFAA, #00ffaa, #00ff55)',
							opacity: 0.06,
							animationDelay: '1s',
						}}></div>
				</div>

				<div className='relative z-10 text-center'>
					<div
						className='flex items-center justify-center w-16 h-16 mx-auto mb-6 rounded-full'
						style={{
							background: 'linear-gradient(135deg, #83EFAA, #00ffaa)',
							boxShadow: '0 4px 20px rgba(0, 255, 136, 0.4)',
						}}>
						<CheckCircle className='w-8 h-8 text-black' />
					</div>
					<h1 className='mb-4 text-3xl font-bold text-transparent bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text'>
						Project Profile Created Successfully!
					</h1>
					<p className='max-w-lg mx-auto mb-8 text-gray-300'>
						Your project profile has been created and verified! You can now
						start creating quests to engage with the community.
					</p>
					<div className='space-y-4'>
						<button
							onClick={handleContinue}
							className='px-8 py-3 text-lg font-semibold transition-all duration-200 rounded-xl'
							style={{
								background: 'linear-gradient(135deg, #83EFAA, #00ffaa)',
								color: '#000',
								boxShadow: '0 2px 10px rgba(0, 255, 136, 0.3)',
							}}
							onMouseEnter={(e) => {
								e.currentTarget.style.boxShadow =
									'0 4px 20px rgba(0, 255, 136, 0.5)';
								e.currentTarget.style.transform = 'translateY(-2px)';
							}}
							onMouseLeave={(e) => {
								e.currentTarget.style.boxShadow =
									'0 2px 10px rgba(0, 255, 136, 0.3)';
								e.currentTarget.style.transform = 'translateY(0)';
							}}>
							Go to Dashboard
						</button>
						<div className='text-sm text-gray-400'>
							Ready to create your first quest?
						</div>
					</div>
				</div>
			</div>
		);
	}

	return (
		<div
			className='relative max-w-full min-h-screen px-4 py-8 mx-auto sm:px-6 lg:px-8'
			style={{ backgroundColor: '#0B0B0B' }}>
			{/* Animated Background */}
			<div className='absolute inset-0 overflow-hidden pointer-events-none'>
				<div
					className='absolute rounded-full -top-40 -right-40 w-80 h-80 blur-3xl animate-cosmic-float'
					style={{
						background: 'linear-gradient(90deg, #83EFAA, #00ffaa, #00ff55)',
						opacity: 0.08,
					}}></div>
				<div
					className='absolute rounded-full -bottom-40 -left-40 w-80 h-80 blur-3xl animate-cosmic-float'
					style={{
						background: 'linear-gradient(90deg, #83EFAA, #00ffaa, #00ff55)',
						opacity: 0.06,
						animationDelay: '1s',
					}}></div>
			</div>

			<div className='relative z-10'>
				{/* Header */}
				<div className='mb-8'>
					<button
						onClick={handleBack}
						className='inline-flex items-center px-4 py-2 mb-6 text-sm font-semibold transition-all duration-200 border rounded-lg'
						style={{
							color: '#83EFAA',
							borderColor: 'rgba(0, 255, 136, 0.3)',
							backgroundColor: 'rgba(0, 255, 136, 0.05)',
						}}
						onMouseEnter={(e) => {
							e.currentTarget.style.borderColor = 'rgba(0, 255, 136, 0.5)';
							e.currentTarget.style.backgroundColor = 'rgba(0, 255, 136, 0.1)';
						}}
						onMouseLeave={(e) => {
							e.currentTarget.style.borderColor = 'rgba(0, 255, 136, 0.3)';
							e.currentTarget.style.backgroundColor = 'rgba(0, 255, 136, 0.05)';
						}}>
						<ArrowLeft className='w-4 h-4 mr-2' />
						Back to Dashboard
					</button>
					<h1 className='mb-2 text-3xl font-bold text-transparent bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text'>
						Create Project Profile
					</h1>
					<p className='text-gray-300'>
						Tell us about your project to get verified and start creating
						campaigns
					</p>
				</div>

				{/* Form */}
				<div
					className='overflow-hidden border rounded-2xl'
					style={{
						background: 'rgba(17, 17, 17, 0.8)',
						borderColor: 'rgba(0, 255, 136, 0.2)',
						backdropFilter: 'blur(10px)',
					}}>
					<div
						className='p-6 border-b'
						style={{ borderColor: 'rgba(0, 255, 136, 0.1)' }}>
						<h2 className='text-xl font-semibold' style={{ color: '#00ffaa' }}>
							Project Information
						</h2>
						<p className='text-sm text-gray-300'>
							All fields marked with * are required. This information will be
							reviewed by our team.
						</p>
					</div>
					<div className='p-6'>
						<form onSubmit={handleSubmit} className='space-y-6'>
							{/* Project Name */}
							<div>
								<label
									htmlFor='name'
									className='block mb-2 text-sm font-medium text-white'>
									<Building className='inline w-4 h-4 mr-2' />
									Project Name *
								</label>
								<Input
									id='name'
									type='text'
									value={formData.name}
									onChange={(e) => updateFormData('name', e.target.value)}
									placeholder='Enter your project name'
									className={errors.name ? 'border-red-500' : ''}
									required
								/>
								{errors.name && (
									<p className='mt-1 text-sm text-red-400'>{errors.name}</p>
								)}
							</div>
							{/* Website */}
							<div>
								<label
									htmlFor='website'
									className='block mb-2 text-sm font-medium text-white'>
									<Globe className='inline w-4 h-4 mr-2' />
									Website
								</label>
								<Input
									id='website'
									type='url'
									value={formData.website}
									onChange={(e) => handleWebsiteChange(e.target.value)}
									placeholder='yourcompany.com'
									className={errors.website ? 'border-red-500' : ''}
								/>
								{errors.website && (
									<p className='mt-1 text-sm text-red-400'>{errors.website}</p>
								)}
								<p className='mt-1 text-sm text-gray-400'>
									Your company website helps us verify your business
								</p>
							</div>
							{/* Industry */}
							<div>
								<label
									htmlFor='industry'
									className='block mb-2 text-sm font-medium text-white'>
									<Building className='inline w-4 h-4 mr-2' />
									Industry *
								</label>
								<select
									id='industry'
									value={formData.industry}
									onChange={(e) => updateFormData('industry', e.target.value)}
									className='w-full px-3 py-2 text-white bg-gray-800 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
									required>
									<option value=''>Select your industry</option>
									<option value='Technology'>Technology</option>
									<option value='Fintech'>Fintech</option>
									<option value='Healthcare'>Healthcare</option>
									<option value='Education'>Education</option>
									<option value='E-commerce'>E-commerce</option>
									<option value='SaaS'>SaaS</option>
									<option value='AI/ML'>AI/ML</option>
									<option value='Blockchain/Crypto'>Blockchain/Crypto</option>
									<option value='Gaming'>Gaming</option>
									<option value='Social Media'>Social Media</option>
									<option value='Real Estate'>Real Estate</option>
									<option value='Food & Beverage'>Food & Beverage</option>
									<option value='Fashion'>Fashion</option>
									<option value='Travel'>Travel</option>
									<option value='Transportation'>Transportation</option>
									<option value='Energy'>Energy</option>
									<option value='Manufacturing'>Manufacturing</option>
									<option value='Media & Entertainment'>
										Media & Entertainment
									</option>
									<option value='Non-profit'>Non-profit</option>
									<option value='Other'>Other</option>
								</select>
								{errors.industry && (
									<p className='mt-1 text-sm text-red-400'>{errors.industry}</p>
								)}
								<p className='mt-1 text-sm text-gray-400'>
									This helps users discover projects in their area of interest
								</p>
							</div>
							{/* Logo URL */}
							<div>
								<label
									htmlFor='logoFile'
									className='block mb-2 text-sm font-medium text-white'>
									<Image className='inline w-4 h-4 mr-2' />
									Logo
								</label>
								<input
									id='logoFile'
									type='file'
									accept='image/*'
									onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
									className='w-full px-3 py-2 text-white bg-gray-800 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
								/>
								<p className='mt-1 text-sm text-gray-400'>
									Upload your project logo (PNG/JPG/SVG, max 5MB)
								</p>
							</div>
							{/* Description */}
							<div>
								<label
									htmlFor='description'
									className='block mb-2 text-sm font-medium text-white'>
									<FileText className='inline w-4 h-4 mr-2' />
									Company Description
								</label>
								<textarea
									id='description'
									value={formData.description}
									onChange={(e) =>
										updateFormData('description', e.target.value)
									}
									placeholder='Tell us about your company, what you do, and your mission...'
									rows={4}
									className='w-full px-3 py-2 text-white placeholder-gray-400 bg-gray-800 border border-gray-600 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
								/>
								<p className='mt-1 text-sm text-gray-400'>
									Help the community understand what your company does
								</p>
							</div>
							{/* Review Notice */}
							<div
								className='p-4 border rounded-lg'
								style={{
									background: 'rgba(0, 255, 136, 0.05)',
									borderColor: 'rgba(0, 255, 136, 0.2)',
								}}>
								<h3 className='mb-2 font-medium' style={{ color: '#00ffaa' }}>
									Beta Fast-Track
								</h3>
								<ul className='space-y-1 text-sm text-gray-300'>
									<li className='flex items-center gap-2'>
										<CheckCircle
											className='w-4 h-4'
											style={{ color: '#83EFAA' }}
										/>
										<span>Your project profile is auto-verified in beta</span>
									</li>
									<li className='flex items-center gap-2'>
										<CheckCircle
											className='w-4 h-4'
											style={{ color: '#83EFAA' }}
										/>
										<span>You can create quests immediately</span>
									</li>
								</ul>
							</div>{' '}
							{/* Submit Buttons */}
							<div className='flex gap-4 pt-4'>
								<button
									type='button'
									onClick={handleBack}
									className='flex-1 px-4 py-3 font-semibold transition-all duration-200 border rounded-lg'
									style={{
										color: '#d1d5db',
										borderColor: 'rgba(60, 60, 60, 0.5)',
										backgroundColor: 'rgba(17, 17, 17, 0.8)',
									}}
									onMouseEnter={(e) => {
										e.currentTarget.style.color = '#83EFAA';
										e.currentTarget.style.borderColor =
											'rgba(0, 255, 136, 0.5)';
									}}
									onMouseLeave={(e) => {
										e.currentTarget.style.color = '#d1d5db';
										e.currentTarget.style.borderColor = 'rgba(60, 60, 60, 0.5)';
									}}>
									Cancel
								</button>
								<button
									type='submit'
									disabled={loading}
									className='flex-1 px-4 py-3 font-semibold transition-all duration-200 rounded-lg'
									style={{
										background: loading
											? 'rgba(0, 255, 136, 0.5)'
											: 'linear-gradient(135deg, #83EFAA, #00ffaa)',
										color: '#000',
										boxShadow: '0 2px 10px rgba(0, 255, 136, 0.3)',
										cursor: loading ? 'not-allowed' : 'pointer',
									}}
									onMouseEnter={(e) => {
										if (!loading) {
											e.currentTarget.style.boxShadow =
												'0 4px 20px rgba(0, 255, 136, 0.5)';
										}
									}}
									onMouseLeave={(e) => {
										e.currentTarget.style.boxShadow =
											'0 2px 10px rgba(0, 255, 136, 0.3)';
									}}>
									{loading ? 'Submitting...' : 'Submit for Review'}
								</button>
							</div>
						</form>
					</div>
				</div>
			</div>
		</div>
	);
}
