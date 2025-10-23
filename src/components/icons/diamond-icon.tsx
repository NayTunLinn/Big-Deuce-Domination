import { cn } from "@/lib/utils";

export function DiamondIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={cn("w-6 h-6", className)}
    >
      <path d="M12 2L2 12l10 10 10-10L12 2z" />
    </svg>
  );
}
