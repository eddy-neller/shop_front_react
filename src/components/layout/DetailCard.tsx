import type { ReactNode } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

interface DetailCardProps {
  readonly title: string;
  readonly headingLevel?: "h1" | "h3";
  readonly metadata: ReactNode;
  readonly action: ReactNode;
  readonly children: ReactNode;
}

export default function DetailCard({
  title,
  headingLevel: Heading = "h1",
  metadata,
  action,
  children,
}: DetailCardProps) {
  return (
    // `w-full` : sans lui, dans la grille d'une fenêtre d'aperçu, `mx-auto`
    // réduirait la carte à la largeur de son texte.
    <Card className="mx-auto w-full max-w-4xl">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <Heading className="wrap-break-word text-3xl font-bold text-foreground">
            {title}
          </Heading>
          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            {metadata}
          </div>
        </div>
        {action}
      </CardHeader>
      <CardContent className="space-y-6">{children}</CardContent>
    </Card>
  );
}
