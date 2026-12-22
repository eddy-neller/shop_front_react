import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import CategorySection from "@/components/category/CategorySection";
import PageShell from "@/components/layout/PageShell";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import JukeboxCard from "@/features/Jukebox/components/JukeboxCard";
import JukeboxCategoryGrid from "@/features/Jukebox/components/JukeboxCategoryGrid";
import JukeboxCategoryNav from "@/features/Jukebox/components/JukeboxCategoryNav";
import JukeboxHeader from "@/features/Jukebox/components/JukeboxHeader";
import JukeboxPlayerBar from "@/features/Jukebox/components/JukeboxPlayerBar";
import JukeboxSkeleton from "@/features/Jukebox/components/JukeboxSkeleton";
import {
  useCategories,
  useCategory,
} from "@/features/Jukebox/hooks/useJukebox";
import { useJukeboxPlayer } from "@/features/Jukebox/hooks/useJukeboxPlayer";

// La catégorie choisie et la page de ses morceaux vivent dans l'URL
// (`?cat=<id>&page=<n>`) : les pochettes et les pastilles sont des liens. Le
// lecteur appartient à la page : la musique continue d'une catégorie à
// l'autre.
export default function JukeboxPage() {
  const { t } = useTranslation("jukebox");
  const { setBreadcrumbItems } = useBreadcrumb();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategoryId = searchParams.get("cat");
  const parsedPage = Number(searchParams.get("page"));
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const player = useJukeboxPlayer();
  const categories = useCategories();
  // Même requête que la vue de la catégorie : elle situe sa racine.
  const selectedCategory = useCategory(selectedCategoryId ?? undefined);
  const activeRootId = selectedCategoryId
    ? (selectedCategory.data?.ancestors[0]?.id ?? selectedCategoryId)
    : null;

  useEffect(() => {
    setBreadcrumbItems([{ key: "jukebox", title: t("title"), active: true }]);
  }, [setBreadcrumbItems, t]);

  const handlePageChange = (nextPage: number) => {
    setSearchParams((params) => {
      const nextParams = new URLSearchParams(params);

      if (nextPage <= 1) {
        nextParams.delete("page");
      } else {
        nextParams.set("page", String(nextPage));
      }

      return nextParams;
    });
  };

  const renderContent = () => {
    if (selectedCategoryId) {
      return (
        <JukeboxCard
          categoryId={selectedCategoryId}
          page={page}
          onPageChange={handlePageChange}
          currentSongId={player.song?.id}
          playing={player.playing}
          shuffle={player.shuffle}
          onPlaySong={player.playAt}
          onPlayList={player.playList}
          onToggleShuffle={player.toggleShuffle}
        />
      );
    }
    if (categories.isPending) return <JukeboxSkeleton />;
    if (categories.isError) {
      return <ErrorLoadingCard message={t("errors.loadCategories")} />;
    }

    return (
      <CategorySection
        level={2}
        title={t("home.title")}
        description={t("home.subtitle")}
      >
        <JukeboxCategoryGrid categories={categories.data} />
      </CategorySection>
    );
  };

  return (
    <>
      <Helmet>
        <title>{t("helmet.home.title")}</title>
        <meta name="description" content={t("helmet.home.description")} />
      </Helmet>

      <PageShell className="pt-10 pb-16">
        <div className="flex flex-col gap-8">
          <JukeboxHeader
            categories={categories.data}
            playing={player.playing}
          />
          {categories.isSuccess && (
            <JukeboxCategoryNav
              categories={categories.data}
              activeId={activeRootId}
            />
          )}
          {renderContent()}
          <JukeboxPlayerBar player={player} />
        </div>
      </PageShell>
    </>
  );
}
