import { Button, Card, CardContent } from "@rocketo/ui";
import { CheckCircle, ArrowRight, Users, Building, Award, Zap } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  action: string;
  actionUrl: string;
}

export function OnboardingFlow() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);

  const getOnboardingSteps = (): OnboardingStep[] => {
    if (user?.clerkRole === "community") {
      return [
        {
          id: "profile",
          title: "Complete Your Profile",
          description: "Add your username and social links to get started",
          icon: <Users className="h-8 w-8 text-blue-400" />,
          action: "Complete Profile",
          actionUrl: "/community/profile"
        },
        {
          id: "first-quest",
          title: "Complete Your First Quest",
          description: "Try a quest to earn your first points and rewards",
          icon: <Award className="h-8 w-8 text-emerald-400" />,
          action: "Browse Quests",
          actionUrl: "/community"
        },
        {
          id: "wallet",
          title: "Check Your Wallet",
          description: "View your earned points and available rewards",
          icon: <Zap className="h-8 w-8 text-yellow-400" />,
          action: "View Wallet",
          actionUrl: "/community/wallet"
        }
      ];
    } else if (user?.clerkRole === "startup_unverified" || user?.clerkRole === "startup_verified") {
      return [
        {
          id: "startup-profile",
          title: "Create Your Startup Profile",
          description: "Set up your startup profile to start creating campaigns",
          icon: <Building className="h-8 w-8 text-purple-400" />,
          action: "Create Profile",
          actionUrl: "/startup/profile/create"
        },
        {
          id: "first-campaign",
          title: "Create Your First Campaign",
          description: "Launch your first quest campaign to engage with the community",
          icon: <Award className="h-8 w-8 text-emerald-400" />,
          action: "Create Campaign",
          actionUrl: "/startup/campaigns/new"
        },
        {
          id: "wallet",
          title: "Check Your Wallet",
          description: "View your campaign spending and point balance",
          icon: <Zap className="h-8 w-8 text-yellow-400" />,
          action: "View Wallet",
          actionUrl: "/startup/wallet"
        }
      ];
    }
    return [];
  };

  const steps = getOnboardingSteps();
  const currentStepData = steps[currentStep];

  const handleStepComplete = (stepId: string) => {
    setCompletedSteps(prev => [...prev, stepId]);
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Onboarding complete
      localStorage.setItem("onboarding_completed", "true");
      navigate(user?.clerkRole === "community" ? "/community" : "/startup");
    }
  };

  const handleSkip = () => {
    localStorage.setItem("onboarding_completed", "true");
    navigate(user?.clerkRole === "community" ? "/community" : "/startup");
  };

  if (steps.length === 0) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-white">Welcome to Rocketo!</h1>
            <span className="text-gray-400 text-sm">
              Step {currentStep + 1} of {steps.length}
            </span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Current Step */}
        <Card className="bg-gray-800 border-gray-700 mb-6">
          <CardContent className="p-8 text-center">
            <div className="mb-6">
              {currentStepData.icon}
            </div>
            <h2 className="text-2xl font-bold text-white mb-4">
              {currentStepData.title}
            </h2>
            <p className="text-gray-300 mb-8 text-lg">
              {currentStepData.description}
            </p>
            <div className="flex gap-4 justify-center">
              <Button
                onClick={() => {
                  navigate(currentStepData.actionUrl);
                  handleStepComplete(currentStepData.id);
                }}
                className="flex items-center gap-2"
              >
                {currentStepData.action}
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                onClick={handleSkip}
                variant="outline"
                className="text-gray-400 border-gray-600 hover:text-white hover:border-gray-500"
              >
                Skip for now
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Completed Steps */}
        {completedSteps.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-white mb-4">Completed Steps</h3>
            {completedSteps.map((stepId) => {
              const step = steps.find(s => s.id === stepId);
              if (!step) return null;
              return (
                <div key={stepId} className="flex items-center gap-3 p-3 bg-emerald-900/20 border border-emerald-700/30 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-emerald-400" />
                  <span className="text-emerald-300">{step.title}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
