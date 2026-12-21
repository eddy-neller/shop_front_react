import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface CategoryCardProps {
  readonly title: ReactNode;
  // Nom accessible de la liste des forums.
  readonly label: string;
  readonly description?: string | null;
  // Les lignes des forums (`CategoryRow`).
  readonly children: ReactNode;
}

// Une catégorie racine et ses forums, en tableau comme sur en_develop.
export default function CategoryCard({
  title,
  label,
  description,
  children,
}: CategoryCardProps) {
  const { t } = useTranslation("forum");

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <CardHeader className="border-b bg-muted px-4 py-3">
        <CardTitle className="text-base">{title}</CardTitle>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </CardHeader>
      <CardContent className="px-0">
        <div
          aria-hidden="true"
          className="hidden grid-cols-[1fr_7rem_7rem_12rem] gap-3 border-b px-4 py-2 text-sm font-bold md:grid"
        >
          <span>{t("category.headers.forums")}</span>
          <span className="text-center">
            {t("category.headers.discussions")}
          </span>
          <span className="text-center">{t("category.headers.messages")}</span>
          <span className="text-right">
            {t("category.headers.lastMessage")}
          </span>
        </div>
        <ul aria-label={label}>{children}</ul>
      </CardContent>
    </Card>
  );
}
