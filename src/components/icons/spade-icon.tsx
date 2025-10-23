import { cn } from "@/lib/utils";

export function SpadeIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={cn("w-6 h-6", className)}
    >
      <path d="M12 2C9.486 2 2 9.486 2 12c0 2.515 2.515 5.176 5 6.32V19h-1v2h10v-2h-1v-.68c2.485-1.144 5-3.805 5-6.32C22 9.486 14.514 2 12 2z" />
    </svg>
  );
}
