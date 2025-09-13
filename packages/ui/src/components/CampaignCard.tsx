import type { Campaign } from "@rocketo/domain";
import { Award, Calendar } from "lucide-react";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Card, CardContent } from "./Card";
import { MarkdownText } from "./MarkdownText";

export interface CampaignCardProps {
  campaign: Campaign;
  onViewDetails: (campaignId: string) => void;
  showStartupName?: boolean;
  startupName?: string;
}

export function CampaignCard({
  campaign,
  onViewDetails,
  showStartupName = false,
  startupName,
}: CampaignCardProps) {
  return (
    <Card hover className="h-full group">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-white mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors duration-200">
              {campaign.title}
            </h3>
            {showStartupName && startupName && (
              <p className="text-sm text-gray-400 mb-2">by {startupName}</p>
            )}
          </div>
          <Badge
            variant="info"
            size="sm"
            className="group-hover:scale-110 transition-transform duration-200"
          >
            {campaign.status}
          </Badge>
        </div>

        <div className="text-gray-300 mb-4 line-clamp-3">
          <MarkdownText className="text-gray-300">{campaign.summary}</MarkdownText>
        </div>

        <div className="flex items-center gap-4 text-sm text-gray-400 mb-6">
          <div className="flex items-center gap-1">
            <Award className="h-4 w-4" />
            <span>{campaign.budgetPoints.toLocaleString()} pts</span>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            <span>{campaign.createdAt.toLocaleDateString()}</span>
          </div>
        </div>

        <Button
          variant="outline"
          className="w-full group-hover:bg-blue-900 group-hover:border-blue-400 group-hover:text-blue-300 transition-all duration-200"
          onClick={() => onViewDetails(campaign.id)}
        >
          View Details
        </Button>
      </CardContent>
    </Card>
  );
}
