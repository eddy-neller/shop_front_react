import type { ReactNode } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface StatusPageProps {
  icon: ReactNode;
  title: string;
  subtitle?: string;
  actions: ReactNode;
  children: ReactNode;
}

// Page réduite à une carte centrée : une icône, un titre, un message et ce que
// le visiteur peut faire (page introuvable, page en erreur).
export default function StatusPage({
  icon,
  title,
  subtitle,
  actions,
  children,
}: StatusPageProps) {
  return (
    <div className="flex items-center justify-center grow py-16 px-4 bg-page">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-muted">
            {icon}
          </div>
          <CardTitle className="text-4xl font-bold">
            <h1>{title}</h1>
          </CardTitle>
          {subtitle && (
            <CardDescription className="text-lg">{subtitle}</CardDescription>
          )}
        </CardHeader>
        <CardContent className="text-muted-foreground">{children}</CardContent>
        <CardFooter className="flex flex-col gap-2">{actions}</CardFooter>
      </Card>
    </div>
  );
}
