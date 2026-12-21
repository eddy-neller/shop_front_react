import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import PartnerImage from "@/features/Partner/components/PartnerImage";
import type { PartnerSummary } from "@/features/Partner/types/partner";

interface PartnerCardProps {
  readonly partner: PartnerSummary;
}

export default function PartnerCard({ partner }: PartnerCardProps) {
  const { t } = useTranslation("partner");
  return (
    <Card className="h-full overflow-hidden py-0 transition-shadow hover:shadow-md">
      <Link
        to={`/partner/${partner.id}`}
        className="block h-full rounded-xl focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-primary"
      >
        <CardContent className="space-y-3 p-4">
          <PartnerImage imageUrl={partner.imageUrl} alt="" />
          <h2 className="wrap-break-word font-semibold">{partner.title}</h2>
          {partner.published === false && (
            <p className="text-sm text-muted-foreground">{t("card.pending")}</p>
          )}
        </CardContent>
      </Link>
    </Card>
  );
}
