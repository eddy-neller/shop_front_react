import { useTranslation } from "react-i18next";
import { ExternalLink, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import DetailCard from "@/components/layout/DetailCard";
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
    <DetailCard
      title={site.title}
      metadata={
        <>
          <span>{t("card.madeIn", { date: madeIn })}</span>
          <span className="inline-flex items-center gap-1.5">
            <Eye className="h-4 w-4" aria-hidden="true" />
            {t("card.clicks", { count: site.nbClic })}
          </span>
        </>
      }
      action={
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
      }
    >
      <SiteScreenshot imageUrl={site.imageUrl} alt={site.title} whole />

      <dl className="grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-sm font-semibold text-foreground">
            {t("card.role")}
          </dt>
          <dd className="wrap-break-word text-muted-foreground">{site.role}</dd>
        </div>
        <div>
          <dt className="text-sm font-semibold text-foreground">
            {t("card.tech")}
          </dt>
          <dd className="wrap-break-word text-muted-foreground">
            {site.technologie}
          </dd>
        </div>
      </dl>

      <p className="whitespace-pre-line wrap-break-word leading-relaxed text-muted-foreground">
        {site.description}
      </p>
    </DetailCard>
  );
}
