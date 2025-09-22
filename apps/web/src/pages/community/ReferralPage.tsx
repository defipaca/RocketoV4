import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, ReferralCard, Button, Badge } from '@rocketo/ui';
import { referralsService } from '@rocketo/data';
import type { ReferralStats, Referral } from '@rocketo/domain';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Users, Award, TrendingUp, Calendar, ExternalLink } from 'lucide-react';
import { SEOHead, SEOConfigs } from '../../components/SEOHead';

export function ReferralPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [referralStats, setReferralStats] = useState<ReferralStats | null>(null);
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      // Set immediate fallback code first
      const immediateCode = generateSimpleReferralCode(user.id);
      console.log('🔗 Setting immediate referral code:', immediateCode);
      
      setReferralStats({
        referralCode: immediateCode,
        clicks: 0,
        successfulReferrals: 0,
        totalReferrals: 0,
        totalPointsEarned: 0,
        codeActive: true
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
      console.log('🔗 Loading referral data for user:', user.id);
      
      // First, try the database approach
      try {
        const [stats, userReferrals] = await Promise.all([
          referralsService.getReferralStats(user.id),
          referralsService.getUserReferrals(user.id)
        ]);

        console.log('✅ Database referral data loaded:', stats);
        // Update with real data but keep the code if it's better
        setReferralStats(prevStats => ({
          ...stats,
          referralCode: stats.referralCode || prevStats?.referralCode || generateSimpleReferralCode(user.id)
        }));
        setReferrals(userReferrals);
        return;
      } catch (dbError) {
        console.warn('⚠️ Database referral functions not available:', dbError);
      }

      // Database failed, but we already have immediate code set
      console.log('🔄 Database failed, keeping immediate fallback code');
      // Don't override the immediate code we already set
      
    } catch (error) {
      console.error('❌ Failed to load any referral data:', error);
      // Don't override - we already set immediate code
      
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Sign In Required</h1>
          <p className="text-gray-400 mb-6">Please sign in to access your referral dashboard.</p>
          <Button onClick={() => navigate('/auth/signin')}>
            Sign In
          </Button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-4 border-purple-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-400">Loading your referral dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <SEOHead {...SEOConfigs.community} />
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="outline"
            onClick={() => navigate('/community')}
            className="mb-4 text-white border-gray-600 hover:bg-gray-700"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-white mb-4">
              <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                Referral Program
              </span>
            </h1>
            <p className="text-gray-300 text-lg">
              Invite friends and earn <span className="text-purple-400 font-bold">500 points</span> for each successful referral!
            </p>
            
            {/* Beta Notice */}
            <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-orange-600/20 rounded-full border border-orange-500/50">
              <span className="text-sm font-bold text-orange-300">🚀 BETA: Referral rewards start after database setup</span>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Referral Card */}
          <div>
            {referralStats ? (
              <ReferralCard
                referralCode={referralStats.referralCode}
                stats={{
                  clicks: referralStats.clicks,
                  successfulReferrals: referralStats.successfulReferrals,
                  totalPointsEarned: referralStats.totalPointsEarned
                }}
                onRefresh={loadReferralData}
              />
            ) : (
              <Card className="bg-gradient-to-br from-purple-900/20 to-blue-900/20 border-purple-500/30">
                <CardContent className="p-8 text-center">
                  <div className="animate-spin h-8 w-8 border-4 border-purple-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                  <p className="text-gray-300">Setting up your referral dashboard...</p>
                  <p className="text-gray-400 text-sm mt-2">
                    This may take a moment if you're accessing it for the first time.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Referral History */}
          <div>
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Users className="h-6 w-6 text-blue-400" />
                  <div>
                    <h3 className="text-xl font-bold text-white">Referral History</h3>
                    <p className="text-gray-400 text-sm">Your successful referrals</p>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                {referrals.length === 0 ? (
                  <div className="text-center py-8">
                    <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-300 mb-2">No referrals yet</p>
                    <p className="text-gray-400 text-sm">
                      Share your referral link to start earning points!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {referrals.slice(0, 10).map((referral) => (
                      <div
                        key={referral.id}
                        className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg border border-gray-600"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
                            <Users className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <div className="text-white font-medium">
                              User {referral.referredUserId.substring(0, 8)}...
                            </div>
                            <div className="text-gray-400 text-sm">
                              {referral.completedAt?.toLocaleDateString() || 'Pending'}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge
                            variant={referral.status === 'completed' ? 'success' : 'warning'}
                          >
                            {referral.status}
                          </Badge>
                          {referral.status === 'completed' && (
                            <div className="text-emerald-400 font-bold text-sm mt-1">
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
        <Card className="mt-8 bg-gradient-to-r from-indigo-900/20 to-purple-900/20 border-indigo-500/30">
          <CardHeader>
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-indigo-400" />
              Maximize Your Referrals
            </h3>
          </CardHeader>
          
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-white font-semibold mb-3">💡 Best Practices</h4>
                <ul className="space-y-2 text-gray-300 text-sm">
                  <li className="flex items-start gap-2">
                    <span className="text-purple-400">•</span>
                    <span>Share with friends interested in startups and tech</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-purple-400">•</span>
                    <span>Post in relevant Discord/Slack communities</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-purple-400">•</span>
                    <span>Share on social media with context about Rocketo</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-purple-400">•</span>
                    <span>Explain the value: earn points by helping startups</span>
                  </li>
                </ul>
              </div>
              
              <div>
                <h4 className="text-white font-semibold mb-3">🎁 Reward Structure</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-emerald-900/30 rounded-lg border border-emerald-500/30">
                    <span className="text-emerald-300">You earn</span>
                    <span className="text-emerald-400 font-bold">500 points</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-blue-900/30 rounded-lg border border-blue-500/30">
                    <span className="text-blue-300">They earn</span>
                    <span className="text-blue-400 font-bold">250 points</span>
                  </div>
                  <div className="text-center text-gray-400 text-sm">
                    Points are awarded instantly when they sign up!
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
