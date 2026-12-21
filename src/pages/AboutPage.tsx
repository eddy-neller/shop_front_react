import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import { Code2, Rocket, Sparkles } from "lucide-react";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";
import TextParagraphs from "@/components/TextParagraphs";

// Chapitres de l'histoire d'E.N Develop, repris de l'ancien front.
const CHAPTERS = [
  { id: "spark", icon: Sparkles },
  { id: "unveil", icon: Code2 },
  { id: "birth", icon: Rocket },
] as const;

export default function AboutPage() {
  const { t } = useTranslation("about");
  const { setBreadcrumbItems } = useBreadcrumb();

  useEffect(() => {
    setBreadcrumbItems([{ key: "about", title: t("title"), active: true }]);
  }, [setBreadcrumbItems, t]);

  return (
    <>
      <Helmet>
        <title>{t("helmet.title")}</title>
        <meta name="description" content={t("helmet.description")} />
      </Helmet>

      <PageShell className="py-8">
        <div className="mx-auto max-w-3xl">
          <PageHeader title={t("title")}>{t("tagline")}</PageHeader>

          {/* Frise : la bordure gauche relie les pastilles des chapitres. */}
          <ol className="ml-5 space-y-12 border-l-2 border-primary/20 pb-4 pl-8 sm:pl-12">
            {CHAPTERS.map(({ id, icon: Icon }, index) => (
              <li key={id} className="relative">
                <span className="absolute -left-[calc(3.25rem+1px)] flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground ring-4 ring-background sm:-left-[calc(4.25rem+1px)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="text-sm font-semibold uppercase tracking-wider text-primary">
                  {t("chapter", { number: index + 1 })}
                </p>
                <h2 className="mt-1 text-2xl font-bold text-foreground">
                  {t(`chapters.${id}.title`)}
                </h2>
                <div className="mt-4 space-y-4 leading-relaxed text-muted-foreground">
                  <TextParagraphs text={t(`chapters.${id}.description`)} />
                </div>
              </li>
            ))}
          </ol>
        </div>
      </PageShell>
    </>
  );
}
