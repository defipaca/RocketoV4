import React from 'react';
import type { Submission } from '@rocketo/domain';
import { Badge } from './Badge';
import { Button } from './Button';
import { ExternalLink, Eye } from 'lucide-react';

export interface SubmissionsTableProps {
  submissions: Submission[];
  onReview: (submissionId: string, decision: 'approve' | 'reject', reason?: string) => void;
  onViewProof: (submission: Submission) => void;
  loading?: boolean;
}

export function SubmissionsTable({ 
  submissions, 
  onReview, 
  onViewProof, 
  loading = false 
}: SubmissionsTableProps) {
  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-gray-600">Loading submissions...</p>
      </div>
    );
  }

  if (submissions.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <p className="text-gray-600">No submissions found</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Submission
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Submitted
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {submissions.map((submission) => (
              <tr key={submission.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => onViewProof(submission)}
                      className="text-blue-600 hover:text-blue-800 transition-colors"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {submission.proofUrl ? 'Link Proof' : 'Text Proof'}
                      </div>
                      <div className="text-sm text-gray-500 truncate max-w-xs">
                        {submission.proofUrl || submission.proofText}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <Badge 
                    variant={
                      submission.status === 'approved' ? 'success' :
                      submission.status === 'rejected' ? 'error' : 'warning'
                    }
                  >
                    {submission.status}
                  </Badge>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {submission.createdAt.toLocaleDateString()}
                </td>
                <td className="px-6 py-4">
                  {submission.status === 'pending' && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => onReview(submission.id, 'approve')}
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onReview(submission.id, 'reject', 'Does not meet requirements')}
                      >
                        Reject
                      </Button>
                    </div>
                  )}
                  {submission.proofUrl && (
                    <a
                      href={submission.proofUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm"
                    >
                      <ExternalLink className="h-3 w-3" />
                      View
                    </a>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}