import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const TONE_CLASSES = {
  success: "bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400",
  error: "bg-red-100 dark:bg-red-900 text-red-600 dark:text-red-400",
} as const;

interface AuthStatusHeroProps {
  tone: keyof typeof TONE_CLASSES;
  icon: ReactNode;
  title: ReactNode;
  // Texte et actions placés sous le titre.
  children: ReactNode;
  className?: string;
}

export default function AuthStatusHero({
  tone,
  icon,
  title,
  children,
  className,
}: AuthStatusHeroProps) {
  return (
    <div className={cn("text-center", className)}>
      <div
        className={cn(
          "rounded-full inline-flex items-center justify-center w-16 h-16 mb-4 [&_svg]:h-10 [&_svg]:w-10",
          TONE_CLASSES[tone]
        )}
      >
        {icon}
      </div>
      <h3 className="text-2xl font-bold mb-2">{title}</h3>
      {children}
    </div>
  );
}
