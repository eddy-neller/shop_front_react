import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface AuthInfoBoxProps {
  children: ReactNode;
  className?: string;
}

export default function AuthInfoBox({ children, className }: AuthInfoBoxProps) {
  return (
    <div
      className={cn("bg-gray-100 dark:bg-gray-800 rounded-lg p-4", className)}
    >
      {children}
    </div>
  );
}
