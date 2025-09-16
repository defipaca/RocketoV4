import React, { useState } from 'react';
import type { ProofType } from '@rocketo/domain';
import { Input, Textarea } from './Input';
import { Button } from './Button';
import { Modal } from './Modal';
import { Upload, Link, Type } from 'lucide-react';

export interface ProofUploaderProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (proof: { url?: string; text?: string; email?: string }) => Promise<void>;
  proofType?: ProofType;
  taskTitle: string;
  collectEmail?: boolean;
  emailPurpose?: string;
}

export function ProofUploader({ 
  isOpen, 
  onClose, 
  onSubmit, 
  proofType, 
  taskTitle,
  collectEmail = false,
  emailPurpose
}: ProofUploaderProps) {
  const [proofUrl, setProofUrl] = useState('');
  const [proofText, setProofText] = useState('');
  const [participantEmail, setParticipantEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await onSubmit({
        url: proofUrl || undefined,
        text: proofText || undefined,
        email: collectEmail ? participantEmail : undefined,
      });
      setProofUrl('');
      setProofText('');
      setParticipantEmail('');
      onClose();
    } catch (error) {
      console.error('Failed to submit proof:', error);
    } finally {
      setLoading(false);
    }
  };

  const getProofTypeIcon = () => {
    switch (proofType) {
      case 'link':
        return <Link className="h-5 w-5" />;
      case 'text':
        return <Type className="h-5 w-5" />;
      case 'screenshot':
        return <Upload className="h-5 w-5" />;
      default:
        return <Upload className="h-5 w-5" />;
    }
  };

  const getProofTypeLabel = () => {
    switch (proofType) {
      case 'link':
        return 'Link Proof';
      case 'text':
        return 'Text Proof';
      case 'screenshot':
        return 'Screenshot Proof';
      default:
        return 'Proof';
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Submit ${getProofTypeLabel()}`}>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg">
          {getProofTypeIcon()}
          <div>
            <h4 className="font-medium text-gray-900">{taskTitle}</h4>
            <p className="text-sm text-gray-600">
              Submit your proof to complete this task
            </p>
          </div>
        </div>

        {(!proofType || proofType === 'link') && (
          <Input
            label="Proof URL"
            type="url"
            value={proofUrl}
            onChange={(e) => setProofUrl(e.target.value)}
            placeholder="https://example.com/proof"
            helperText="Provide a link to your completed work"
          />
        )}

        {(!proofType || proofType === 'text') && (
          <Textarea
            label="Proof Description"
            value={proofText}
            onChange={(e) => setProofText(e.target.value)}
            placeholder="Describe what you completed..."
            rows={4}
            helperText="Provide details about your completed work"
          />
        )}

        {collectEmail && (
          <Input
            label="Email Address"
            type="email"
            value={participantEmail}
            onChange={(e) => setParticipantEmail(e.target.value)}
            placeholder="your@email.com"
            helperText={emailPurpose || "We'll use this to deliver your custom reward"}
            required
          />
        )}

        <div className="flex gap-3 pt-4">
          <Button type="button" variant="outline" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button 
            type="submit" 
            loading={loading}
            disabled={(!proofUrl && !proofText) || (collectEmail && !participantEmail)}
            className="flex-1"
          >
            Submit Proof
          </Button>
        </div>
      </form>
    </Modal>
  );
}