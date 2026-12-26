import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useNow } from "@/lib/time/useNow";
import { diffForHumans, supRepLettre, truncate } from "@/lib/utils/helper";
import type { Signature } from "@/features/Guestbook/types/signature";

// Au-delà, le message est replié derrière « Voir plus ».
export const MESSAGE_PREVIEW_LENGTH = 150;

interface SignatureCardProps {
  readonly signature: Signature;
}

export default function SignatureCard({ signature }: SignatureCardProps) {
  const { t, i18n } = useTranslation("guestbook");
  const [expanded, setExpanded] = useState(false);

  // Les répétitions de lettres (« trooooop ») sont ramenées à une seule, comme
  // sur en_develop ; les mots trop longs passent à la ligne via `wrap-break-word`.
  const message = supRepLettre(signature.message);
  const isLong = message.length > MESSAGE_PREVIEW_LENGTH;
  const lang = i18n.language?.startsWith("fr") ? "fr" : "en";
  const now = useNow();

  return (
    <Card className="gap-3">
      <CardHeader>
        <p className="wrap-break-word text-sm text-muted-foreground">
          {t("card.header", {
            author: supRepLettre(signature.auteur),
            relativeDate: diffForHumans(signature.createdAt, now, lang),
          })}
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="whitespace-pre-line wrap-break-word">
          {expanded || !isLong
            ? message
            : truncate(message, MESSAGE_PREVIEW_LENGTH)}
        </p>
        {isLong && (
          <div className="text-right">
            <Button
              variant="secondary"
              size="sm"
              aria-expanded={expanded}
              onClick={() => setExpanded((prev) => !prev)}
            >
              {expanded ? t("card.showLess") : t("card.showMore")}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
