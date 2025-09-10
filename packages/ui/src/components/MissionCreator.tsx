import React, { useState } from 'react';
import type { ProofType } from '@rocketo/domain';
import { Card, CardContent } from './Card';
import { Input, Textarea } from './Input';
import { Button } from './Button';

export interface MissionCreatorProps {
  campaignId: string;
  onCreateMission: (missionData: {
    campaignId: string;
    title: string;
    description: string;
    verification: ProofType;
    verificationMeta?: Record<string, any>;
    type?: string;
    payoutCents?: number;
    points: number;
    repRequired?: number;
    slots: number;
  }) => Promise<void> | void;
}

export function MissionCreator({ campaignId, onCreateMission }: MissionCreatorProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [verification, setVerification] = useState<ProofType>('link');
  const [points, setPoints] = useState<number>(50);
  const [slots, setSlots] = useState<number>(100);
  const [payoutCents, setPayoutCents] = useState<number>(0);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onCreateMission({
        campaignId,
        title: title.trim(),
        description: description.trim(),
        verification,
        verificationMeta: {},
        type: 'micro',
        payoutCents,
        points,
        repRequired: 0,
        slots,
      });
      setTitle('');
      setDescription('');
      setVerification('link');
      setPoints(50);
      setSlots(100);
      setPayoutCents(0);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-white">Create a Mission</h2>
            <p className="text-gray-400 text-sm mt-1">Define a simple task for your campaign</p>
          </div>

          <Input
            label="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="e.g., Follow us on X"
          />

          <Textarea
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            rows={4}
            placeholder="Explain what the participant needs to do"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Verification</label>
              <select
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                value={verification}
                onChange={(e) => setVerification(e.target.value as ProofType)}
              >
                <option value="link">Link</option>
                <option value="text">Text</option>
                <option value="screenshot">Screenshot</option>
              </select>
            </div>

            <Input
              label="Points"
              type="number"
              min={1}
              value={Number.isNaN(points) ? '' : points}
              onChange={(e) => setPoints(parseInt(e.target.value || '0', 10))}
              required
              helperText="How many points does this mission award?"
            />

            <Input
              label="Slots"
              type="number"
              min={1}
              value={Number.isNaN(slots) ? '' : slots}
              onChange={(e) => setSlots(parseInt(e.target.value || '0', 10))}
              required
              helperText="How many participants can complete this mission?"
            />
          </div>

          <Input
            label="Cash Reward (optional, cents)"
            type="number"
            min={0}
            value={Number.isNaN(payoutCents) ? '' : payoutCents}
            onChange={(e) => setPayoutCents(parseInt(e.target.value || '0', 10))}
            helperText="Optional additional cash reward in cents"
          />

          <div className="flex gap-3 pt-2">
            <Button type="submit" loading={loading} className="flex-1">
              Add Mission
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
