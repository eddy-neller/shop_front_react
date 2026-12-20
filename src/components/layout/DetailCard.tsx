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
    <Card className="mx-auto max-w-4xl">
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-4 space-y-0">
        <div className="min-w-0">
          <Heading className="wrap-break-word text-3xl font-bold text-gray-900">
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
