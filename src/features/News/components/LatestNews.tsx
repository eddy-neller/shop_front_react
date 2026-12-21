import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import Spinner from "@/components/Spinner";
import { Button } from "@/components/ui/button";
import ArticleCard from "@/features/News/components/ArticleCard";
import { useArticles } from "@/features/News/hooks/useArticles";

// Nombre d'articles montrés sur l'accueil : une rangée de trois colonnes.
const LATEST_COUNT = 3;

// Partie « Actualités » de l'accueil : présentation, derniers articles publiés
// et lien vers toutes les actualités. Sans article (ou en erreur), seule la
// présentation reste.
export default function LatestNews() {
  const { t } = useTranslation("news");
  const { data, isPending } = useArticles(1, LATEST_COUNT);
  const articles = data?.items ?? [];

  return (
    <section
      aria-labelledby="home-news-title"
      className="container mx-auto flex flex-col gap-8 border-t px-4 py-16"
    >
      <div className="flex flex-col items-start gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl space-y-3">
          <h2
            id="home-news-title"
            className="text-4xl font-bold text-foreground"
          >
            {t("title")}
          </h2>
          <p className="text-muted-foreground">{t("home.text")}</p>
        </div>
        <Button asChild variant="secondary">
          <Link to="/news">{t("home.cta")}</Link>
        </Button>
      </div>
      {isPending && <Spinner loading size={32} />}
      {articles.length > 0 && (
        <ul aria-label={t("home.latest")} className="grid gap-6 md:grid-cols-3">
          {articles.map((article) => (
            <li key={article.id}>
              <ArticleCard article={article} headingLevel="h3" />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
