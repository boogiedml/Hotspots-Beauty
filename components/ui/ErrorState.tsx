import { FiAlertTriangle } from "react-icons/fi";
import { Button } from "./Button";
import { cn } from "@/lib/utils/cn";

export function ErrorState({
  message,
  onRetry,
  className,
}: {
  message: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center gap-3 rounded-lg border border-danger-soft bg-danger-soft/40 px-6 py-10 text-center",
        className,
      )}
    >
      <FiAlertTriangle className="text-2xl text-danger" aria-hidden="true" />
      <p className="max-w-sm text-sm text-ink">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
