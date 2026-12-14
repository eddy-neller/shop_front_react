import { useTranslation } from "react-i18next";
import { ExternalLink, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import SiteScreenshot from "@/features/Portfolio/components/SiteScreenshot";
import { useSiteClick } from "@/features/Portfolio/hooks/useSites";
import type { Site } from "@/features/Portfolio/types/site";
import { formatDate } from "@/lib/utils/helper";

interface SiteDetailCardProps {
  readonly site: Site;
}

export default function SiteDetailCard({ site }: SiteDetailCardProps) {
  const { t, i18n } = useTranslation("portfolio");
  const siteClick = useSiteClick(site.id);
  const locale = i18n.language?.startsWith("fr") ? "fr-FR" : "en-US";
  const madeIn = formatDate(site.date, locale, false, {
    year: "numeric",
    month: "long",
  });

  // Le lien s'ouvre normalement ; le clic est compté en parallèle.
  const countClick = () => siteClick.mutate();

  return (
    <Card className="mx-auto max-w-4xl">
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-4 space-y-0">
        <div className="min-w-0">
          <h1 className="break-words text-3xl font-bold text-gray-900">
            {site.title}
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span>{t("card.madeIn", { date: madeIn })}</span>
            <span className="inline-flex items-center gap-1.5">
              <Eye className="h-4 w-4" aria-hidden="true" />
              {t("card.clicks", { count: site.nbClic })}
            </span>
          </p>
        </div>
        <Button asChild>
          <a
            href={site.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={countClick}
          >
            {t("card.visit")}
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </Button>
      </CardHeader>
      <CardContent className="space-y-6">
        <SiteScreenshot imageUrl={site.imageUrl} alt={site.title} />

        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-sm font-semibold text-gray-900">
              {t("card.role")}
            </dt>
            <dd className="break-words text-gray-600">{site.role}</dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-gray-900">
              {t("card.tech")}
            </dt>
            <dd className="break-words text-gray-600">{site.technologie}</dd>
          </div>
        </dl>

        <p className="whitespace-pre-line break-words leading-relaxed text-gray-600">
          {site.description}
        </p>
      </CardContent>
    </Card>
  );
}
