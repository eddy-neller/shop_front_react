import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import type { HomeCardItem } from "@/components/home/homeCards";

interface HomeCardProps {
  readonly card: HomeCardItem;
}

// Carte de présentation d'une section du site sur l'accueil.
export default function HomeCard({ card }: HomeCardProps) {
  const { t } = useTranslation("home");

  // Les descriptions reprises d'en_develop séparent leurs paragraphes par \n\n.
  const paragraphs = t(`cards.${card.id}.description`)
    .split("\n")
    .filter((line) => line.trim() !== "");

  return (
    <Card className="flex w-full flex-col text-center">
      <CardHeader className="items-center">
        <div className="mb-2 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
          <card.icon className="h-8 w-8" aria-hidden="true" />
        </div>
        <h2 className="text-2xl font-semibold leading-none tracking-tight">
          {t(`cards.${card.id}.title`)}
        </h2>
      </CardHeader>
      <CardContent className="flex-1 space-y-3 text-muted-foreground">
        {paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </CardContent>
      <CardFooter className="justify-center">
        <Button asChild variant="secondary">
          <Link to={card.to}>{t(`cards.${card.id}.cta`)}</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
