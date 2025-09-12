import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, AdminApprovalModal, SubmissionsTable, Button } from '@rocketo/ui';
import { profilesService, submissionsService } from '@rocketo/data';
import type { StartupProfile, Submission } from '@rocketo/domain';
import { Building, FileText, Users, Award, BarChart3 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function AdminDashboard() {
  const navigate = useNavigate();
  const [pendingStartups, setPendingStartups] = useState<StartupProfile[]>([]);
  const [pendingSubmissions, setPendingSubmissions] = useState<Submission[]>([]);
  const [selectedStartup, setSelectedStartup] = useState<StartupProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    try {
      const [startups, submissions] = await Promise.all([
        profilesService.listPendingStartups(),
        submissionsService.listSubmissions({ status: 'pending', limit: 50 }),
      ]);

      setPendingStartups(startups);
      setPendingSubmissions(submissions);
    } catch (error) {
      console.error('Failed to load admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStartupDecision = async (startupId: string, decision: 'verify' | 'reject', note?: string) => {
    try {
      await profilesService.reviewStartup(startupId, decision, note);
      await loadAdminData(); // Refresh data
      setSelectedStartup(null);
      
      // Show success notification
      const notification = document.createElement('div');
      notification.className = 'fixed top-4 right-4 bg-emerald-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 max-w-md';
      notification.innerHTML = `
        <div class="flex items-center gap-2">
          <span class="text-lg">✅</span>
          <span>Startup ${decision === 'verify' ? 'verified' : 'rejected'} successfully!</span>
        </div>
      `;
      document.body.appendChild(notification);
      
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 3000);
    } catch (error: any) {
      console.error('Failed to review startup:', error);
      
      // Show error notification
      const notification = document.createElement('div');
      notification.className = 'fixed top-4 right-4 bg-red-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 max-w-md';
      notification.innerHTML = `
        <div class="flex items-center gap-2">
          <span class="text-lg">⚠️</span>
          <span>Failed to review startup: ${error.message}</span>
        </div>
      `;
      document.body.appendChild(notification);
      
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 5000);
    }
  };

  const handleSubmissionReview = async (submissionId: string, decision: 'approve' | 'reject', reason?: string) => {
    try {
      await submissionsService.reviewSubmission(submissionId, decision, reason);
      await loadAdminData(); // Refresh data
    } catch (error: any) {
      console.error('Failed to review submission:', error);
      alert(error.message);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-gray-900 min-h-screen">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">🔧 Admin Dashboard</h1>
            <p className="text-gray-300 mt-1">Beta Mode: Most approvals are automated - monitor for issues</p>
          </div>
          <Button
            onClick={() => navigate('/admin/data')}
            className="flex items-center gap-2"
          >
            <BarChart3 className="h-4 w-4" />
            View Data Dashboard
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Building className="h-8 w-8 text-blue-600" />
              <div>
                <div className="text-2xl font-bold text-gray-900">{pendingStartups.length}</div>
                <div className="text-sm text-gray-600">Pending Startups</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <FileText className="h-8 w-8 text-amber-600" />
              <div>
                <div className="text-2xl font-bold text-gray-900">{pendingSubmissions.length}</div>
                <div className="text-sm text-gray-600">Pending Reviews</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Users className="h-8 w-8 text-emerald-600" />
              <div>
                <div className="text-2xl font-bold text-gray-900">0</div>
                <div className="text-sm text-gray-600">Active Members</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <Award className="h-8 w-8 text-purple-600" />
              <div>
                <div className="text-2xl font-bold text-gray-900">0</div>
                <div className="text-sm text-gray-600">Points Distributed</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Pending Startups */}
        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold">Startup Verification Queue</h2>
          </CardHeader>
          <CardContent>
            {pendingStartups.length === 0 ? (
              <div className="text-center py-8">
                <Building className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No pending startup applications</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingStartups.map((startup) => (
                  <div
                    key={startup.id}
                    className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => setSelectedStartup(startup)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">{startup.name}</h4>
                        <p className="text-sm text-gray-600">{startup.website}</p>
                        <p className="text-xs text-gray-500">Applied {startup.createdAt.toLocaleDateString()}</p>
                      </div>
                      <Button variant="outline" size="sm">
                        Review
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pending Submissions */}
        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold">Submission Reviews</h2>
          </CardHeader>
          <CardContent className="p-0">
            <SubmissionsTable
              submissions={pendingSubmissions}
              onReview={handleSubmissionReview}
              onViewProof={(submission) => {
                console.log('View proof:', submission);
              }}
              loading={loading}
            />
          </CardContent>
        </Card>
      </div>

      {selectedStartup && (
        <AdminApprovalModal
          isOpen={!!selectedStartup}
          onClose={() => setSelectedStartup(null)}
          startup={selectedStartup}
          onApprove={handleStartupDecision}
          onReject={handleStartupDecision}
        />
      )}
    </div>
  );
}