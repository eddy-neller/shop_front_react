import { Images } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { GalleryCategory } from "@/features/Gallery/types/gallery";
import { coupeMot, supRepLettre } from "@/lib/utils/helper";

interface CategoryCardProps {
  readonly category: GalleryCategory;
}

export default function CategoryCard({ category }: CategoryCardProps) {
  const { t } = useTranslation("gallery");

  return (
    <Card role="region" aria-label={category.title}>
      <CardHeader className="flex-row items-center justify-between gap-3 space-y-0 border-b p-4">
        <h2 className="min-w-0 break-words">
          {t("category.dotTitlePrefix")}
          <b>{coupeMot(supRepLettre(category.title), 15)}</b>
        </h2>
        <Badge variant="default" className="shrink-0 gap-1 rounded-full">
          <Images className="size-3.5" aria-hidden="true" />
          {t("category.imageCount", { count: category.nbImage })}
        </Badge>
      </CardHeader>
      {category.description && (
        <CardContent className="p-4 text-sm">
          <b>{t("category.description")}</b> :{" "}
          {coupeMot(supRepLettre(category.description), 25)}
        </CardContent>
      )}
    </Card>
  );
}
