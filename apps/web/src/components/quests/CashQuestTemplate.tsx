import { useState } from "react";
import { DollarSign, Users, Clock, Shield, CheckCircle, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader } from "@rocketo/ui";

interface CashQuestTemplateProps {
  onSelect: (template: CashQuestTemplate) => void;
}

export interface CashQuestTemplate {
  id: string;
  name: string;
  description: string;
  suggestedAmount: number;
  maxParticipants: number;
  duration: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  requirements: string[];
  benefits: string[];
}

const templates: CashQuestTemplate[] = [
  {
    id: 'social-share',
    name: 'Social Media Share',
    description: 'Share our content on social media platforms',
    suggestedAmount: 25,
    maxParticipants: 100,
    duration: '1-2 days',
    difficulty: 'easy',
    category: 'Marketing',
    requirements: [
      'Share on at least 2 social platforms',
      'Include required hashtags',
      'Screenshot proof required'
    ],
    benefits: [
      'High engagement potential',
      'Quick completion time',
      'Viral reach opportunity'
    ]
  },
  {
    id: 'product-review',
    name: 'Product Review',
    description: 'Write a detailed review of our product',
    suggestedAmount: 50,
    maxParticipants: 50,
    duration: '3-5 days',
    difficulty: 'medium',
    category: 'Content',
    requirements: [
      'Minimum 200 words',
      'Include product screenshots',
      'Post on review platform'
    ],
    benefits: [
      'Detailed feedback',
      'SEO value',
      'Trust building'
    ]
  },
  {
    id: 'beta-testing',
    name: 'Beta Testing',
    description: 'Test our new feature and provide feedback',
    suggestedAmount: 100,
    maxParticipants: 20,
    duration: '1-2 weeks',
    difficulty: 'hard',
    category: 'Product',
    requirements: [
      'Complete all test scenarios',
      'Document bugs found',
      'Provide improvement suggestions'
    ],
    benefits: [
      'Quality assurance',
      'User feedback',
      'Feature validation'
    ]
  },
  {
    id: 'referral-campaign',
    name: 'Referral Campaign',
    description: 'Refer new users to our platform',
    suggestedAmount: 75,
    maxParticipants: 200,
    duration: '1 week',
    difficulty: 'medium',
    category: 'Growth',
    requirements: [
      'Refer at least 3 new users',
      'Users must complete signup',
      'Track referral codes'
    ],
    benefits: [
      'Direct user acquisition',
      'Viral growth potential',
      'High conversion rate'
    ]
  }
];

export function CashQuestTemplates({ onSelect }: CashQuestTemplateProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'text-green-400 bg-green-900/30 border-green-500/30';
      case 'medium':
        return 'text-yellow-400 bg-yellow-900/30 border-yellow-500/30';
      case 'hard':
        return 'text-red-400 bg-red-900/30 border-red-500/30';
      default:
        return 'text-gray-400 bg-gray-900/30 border-gray-500/30';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Marketing':
        return '📢';
      case 'Content':
        return '📝';
      case 'Product':
        return '🔧';
      case 'Growth':
        return '📈';
      default:
        return '🎯';
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white mb-2">Cash Quest Templates</h2>
        <p className="text-gray-400">
          Choose from proven quest templates to quickly launch your cash campaign
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {templates.map((template) => (
          <Card
            key={template.id}
            className={`bg-gray-800/50 border-gray-700 hover:border-yellow-500/50 transition-all duration-300 cursor-pointer ${
              selectedTemplate === template.id ? 'ring-2 ring-yellow-500/50' : ''
            }`}
            onClick={() => setSelectedTemplate(template.id)}
          >
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="text-2xl">{getCategoryIcon(template.category)}</div>
                  <div>
                    <h3 className="text-lg font-bold text-white">{template.name}</h3>
                    <p className="text-gray-400 text-sm">{template.category}</p>
                  </div>
                </div>
                <div className={`px-2 py-1 rounded-full text-xs font-medium border ${getDifficultyColor(template.difficulty)}`}>
                  {template.difficulty}
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <p className="text-gray-300 text-sm">{template.description}</p>

              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-3">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <DollarSign className="w-4 h-4 text-yellow-400" />
                    <span className="text-sm font-semibold text-white">
                      ${template.suggestedAmount}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400">Reward</p>
                </div>
                
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Users className="w-4 h-4 text-blue-400" />
                    <span className="text-sm font-semibold text-white">
                      {template.maxParticipants}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400">Max Users</p>
                </div>
                
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Clock className="w-4 h-4 text-green-400" />
                    <span className="text-sm font-semibold text-white">
                      {template.duration}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400">Duration</p>
                </div>
              </div>

              {/* Requirements */}
              <div>
                <h4 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  Requirements
                </h4>
                <ul className="space-y-1">
                  {template.requirements.map((req, index) => (
                    <li key={index} className="text-xs text-gray-300 flex items-start gap-2">
                      <span className="text-gray-500 mt-0.5">•</span>
                      {req}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Benefits */}
              <div>
                <h4 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-blue-400" />
                  Benefits
                </h4>
                <ul className="space-y-1">
                  {template.benefits.map((benefit, index) => (
                    <li key={index} className="text-xs text-gray-300 flex items-start gap-2">
                      <span className="text-green-500 mt-0.5">✓</span>
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(template);
                }}
                className="w-full py-2 px-4 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white rounded-lg font-semibold transition-all duration-200 flex items-center justify-center gap-2"
              >
                Use This Template
                <DollarSign className="w-4 h-4" />
              </button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Custom Template Option */}
      <Card className="bg-gray-800/30 border-dashed border-gray-600 hover:border-yellow-500/50 transition-all duration-300">
        <CardContent className="p-6 text-center">
          <div className="w-12 h-12 bg-gray-700 rounded-xl flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">➕</span>
          </div>
          <h3 className="text-lg font-bold text-white mb-2">Create Custom Template</h3>
          <p className="text-gray-400 text-sm mb-4">
            Design your own quest template from scratch
          </p>
          <button
            onClick={() => onSelect({
              id: 'custom',
              name: 'Custom Quest',
              description: 'Create your own quest requirements',
              suggestedAmount: 50,
              maxParticipants: 50,
              duration: '1 week',
              difficulty: 'medium',
              category: 'Custom',
              requirements: [],
              benefits: []
            })}
            className="px-6 py-2 border border-gray-600 hover:border-yellow-500 text-gray-300 hover:text-white rounded-lg transition-colors"
          >
            Start Custom
          </button>
        </CardContent>
      </Card>
    </div>
  );
}
