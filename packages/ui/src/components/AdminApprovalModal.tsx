import type { StartupProfile } from "@rocketo/domain";
import { Building, ExternalLink } from "lucide-react";
import { useState } from "react";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Textarea } from "./Input";
import { Modal } from "./Modal";

export interface AdminApprovalModalProps {
  isOpen: boolean;
  onClose: () => void;
  startup: StartupProfile | null;
  onApprove: (startupId: string, note?: string) => Promise<void>;
  onReject: (startupId: string, note: string) => Promise<void>;
  onError?: (message: string) => void;
}

export function AdminApprovalModal({
  isOpen,
  onClose,
  startup,
  onApprove,
  onReject,
  onError,
}: AdminApprovalModalProps) {
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  if (!startup) return null;

  const handleApprove = async () => {
    setLoading(true);
    try {
      await onApprove(startup.id, note || undefined);
      setNote("");
      onClose();
    } catch (error) {
      console.error("Failed to approve startup:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (!note.trim()) {
      if (onError) {
        onError("Please provide a reason for rejection");
      } else {
        alert("Please provide a reason for rejection");
      }
      return;
    }

    setLoading(true);
    try {
      await onReject(startup.id, note);
      setNote("");
      onClose();
    } catch (error) {
      console.error("Failed to reject startup:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Review Startup Application"
      size="lg"
    >
      <div className="space-y-6">
        <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
            {startup.logoUrl ? (
              <img
                src={startup.logoUrl}
                alt={startup.name}
                className="w-8 h-8 rounded"
              />
            ) : (
              <Building className="h-6 w-6 text-blue-600" />
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h3 className="text-lg font-semibold text-gray-900">
                {startup.name}
              </h3>
              <Badge variant="warning">{startup.status}</Badge>
            </div>
            {startup.website && (
              <a
                href={startup.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm"
              >
                <ExternalLink className="h-3 w-3" />
                {startup.website}
              </a>
            )}
          </div>
        </div>

        {startup.description && (
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Description</h4>
            <p className="text-gray-600">{startup.description}</p>
          </div>
        )}

        <div>
          <h4 className="font-medium text-gray-900 mb-2">
            Application Details
          </h4>
          <div className="text-sm text-gray-600 space-y-1">
            <p>
              <strong>Applied:</strong> {startup.createdAt.toLocaleDateString()}
            </p>
            <p>
              <strong>Owner ID:</strong> {startup.ownerUserId}
            </p>
          </div>
        </div>

        <Textarea
          label="Review Note (Optional)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Add any notes about your decision..."
          rows={3}
        />

        <div className="flex gap-3 pt-4">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={loading}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            variant="outline"
            onClick={handleReject}
            loading={loading}
            className="flex-1 text-red-600 border-red-300 hover:bg-red-50"
          >
            Reject
          </Button>
          <Button
            variant="secondary"
            onClick={handleApprove}
            loading={loading}
            className="flex-1"
          >
            Approve
          </Button>
        </div>
      </div>
    </Modal>
  );
}
