import { Loader2 } from "lucide-react";

interface LoadingOverlayProps {
  isLoading: boolean;
  message?: string;
}

export default function LoadingOverlay({ isLoading, message = "Loading..." }: LoadingOverlayProps) {
  if (!isLoading) return null;
  
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-white bg-opacity-75">
      <div className="flex flex-col items-center p-6 rounded-lg">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-neutral-700 font-medium">{message}</p>
      </div>
    </div>
  );
}
