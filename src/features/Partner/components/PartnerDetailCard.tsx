import { ExternalLink } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import PartnerDetailView from "@/features/Partner/components/PartnerDetailView";
import { usePartnerClick } from "@/features/Partner/hooks/usePartners";
import type { Partner } from "@/features/Partner/types/partner";

interface PartnerDetailCardProps {
  readonly partner: Partner;
}

export default function PartnerDetailCard({ partner }: PartnerDetailCardProps) {
  const { t } = useTranslation("partner");
  const click = usePartnerClick(partner.id);
  return (
    <PartnerDetailView
      partner={partner}
      action={
        <Button asChild>
          <a
            href={partner.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              if (partner.published !== false) click.mutate();
            }}
          >
            {t("card.visit")}
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </Button>
      }
    />
  );
}
