import type { ReactNode } from "react";
import { Eye, Globe } from "lucide-react";
import { useTranslation } from "react-i18next";
import DetailCard from "@/components/layout/DetailCard";
import PartnerImage from "@/features/Partner/components/PartnerImage";
import type { Partner } from "@/features/Partner/types/partner";
import { formatDate } from "@/lib/utils/helper";

interface PartnerDetailViewProps {
  readonly partner: Pick<
    Partner,
    | "title"
    | "url"
    | "description"
    | "imageUrl"
    | "createdAt"
    | "nbClic"
    | "published"
  >;
  readonly action: ReactNode;
  readonly headingLevel?: "h1" | "h3";
}

export default function PartnerDetailView({
  partner,
  action,
  headingLevel,
}: PartnerDetailViewProps) {
  const { t, i18n } = useTranslation("partner");
  return (
    <DetailCard
      title={partner.title}
      metadata={
        <>
          {/* Adresse affichée comme dans l'ancienne fiche, y compris dans l'aperçu. */}
          <span className="inline-flex min-w-0 items-center gap-1.5 break-all">
            <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
            {partner.url}
          </span>
          <span>
            {t("card.created", {
              date: formatDate(
                partner.createdAt,
                i18n.language.startsWith("fr") ? "fr-FR" : "en-US",
                false
              ),
            })}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Eye className="h-4 w-4" aria-hidden="true" />
            {t("card.clicks", { count: partner.nbClic })}
          </span>
          {partner.published === false && (
            <span role="status">{t("card.pending")}</span>
          )}
        </>
      }
      action={action}
      headingLevel={headingLevel}
    >
      {/* Comme l'ancienne fiche : pas de bloc image tant que l'admin n'en a pas ajouté. */}
      {partner.imageUrl && (
        <PartnerImage imageUrl={partner.imageUrl} alt={partner.title} whole />
      )}
      <p className="whitespace-pre-line wrap-break-word leading-relaxed text-muted-foreground">
        {partner.description}
      </p>
    </DetailCard>
  );
}
