import { Link } from "react-router";
import { Card, CardContent } from "@/components/ui/card";
import SiteScreenshot from "@/features/Portfolio/components/SiteScreenshot";
import type { SiteSummary } from "@/features/Portfolio/types/site";

interface SiteCardProps {
  readonly site: SiteSummary;
}

// Vignette d'un site : toute la carte mène à sa fiche.
export default function SiteCard({ site }: SiteCardProps) {
  return (
    <Card className="h-full overflow-hidden py-0 transition-shadow hover:shadow-md">
      <Link
        to={`/portfolio/${site.id}`}
        className="block h-full rounded-xl focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <CardContent className="space-y-3 p-4">
          <SiteScreenshot imageUrl={site.imageUrl} alt="" />
          <h2 className="wrap-break-word font-semibold text-foreground">
            {site.title}
          </h2>
        </CardContent>
      </Link>
    </Card>
  );
}
