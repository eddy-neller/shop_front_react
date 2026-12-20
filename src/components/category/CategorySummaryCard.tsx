import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { coupeMot, supRepLettre } from "@/lib/utils/helper";

interface CategorySummaryCardProps {
  readonly title: string;
  readonly description?: string;
  // Contenu de la pastille : icône et nombre d'éléments (images, morceaux…).
  readonly count: ReactNode;
}

// Présentation de la catégorie choisie, au-dessus de ses éléments.
export default function CategorySummaryCard({
  title,
  description,
  count,
}: CategorySummaryCardProps) {
  const { t } = useTranslation("common");

  return (
    <Card role="region" aria-label={title}>
      <CardHeader className="flex-row items-center justify-between gap-3 space-y-0 border-b p-4">
        <h2 className="min-w-0 wrap-break-word">
          {t("categoryCard.dotTitlePrefix")}
          <b>{coupeMot(supRepLettre(title), 15)}</b>
        </h2>
        <Badge variant="default" className="shrink-0 gap-1 rounded-full">
          {count}
        </Badge>
      </CardHeader>
      {description && (
        <CardContent className="p-4 text-sm">
          <b>{t("categoryCard.description")}</b> :{" "}
          {coupeMot(supRepLettre(description), 25)}
        </CardContent>
      )}
    </Card>
  );
}
