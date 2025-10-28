import { Loader2, AlertCircle, Inbox } from "lucide-react";

interface StateProps {
  message: string;
  description?: string;
  icon?: React.ReactNode;
}

export function LoadingState({ message, description }: StateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <Loader2 className="h-8 w-8 animate-spin text-gray-400 mb-4" />
      <h3 className="text-lg font-medium text-white mb-2">{message}</h3>
      {description && (
        <p className="text-gray-400 text-center max-w-md">{description}</p>
      )}
    </div>
  );
}

export function ErrorState({ message, description }: StateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <AlertCircle className="h-8 w-8 text-red-400 mb-4" />
      <h3 className="text-lg font-medium text-white mb-2">{message}</h3>
      {description && (
        <p className="text-gray-400 text-center max-w-md">{description}</p>
      )}
    </div>
  );
}

export function EmptyState({ message, description, icon }: StateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      {icon || <Inbox className="h-8 w-8 text-gray-400 mb-4" />}
      <h3 className="text-lg font-medium text-white mb-2">{message}</h3>
      {description && (
        <p className="text-gray-400 text-center max-w-md">{description}</p>
      )}
    </div>
  );
}
