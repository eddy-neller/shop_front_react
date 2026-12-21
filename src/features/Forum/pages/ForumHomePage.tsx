import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import Spinner from "@/components/Spinner";
import PageHeader from "@/components/layout/PageHeader";
import PageShell from "@/components/layout/PageShell";
import CategoryBoard from "@/features/Forum/components/Category/CategoryBoard";
import ForumPerms from "@/features/Forum/components/ForumPerms";
import { useForumCategories } from "@/features/Forum/hooks/useForum";

export default function ForumHomePage() {
  const { t } = useTranslation("forum");
  const { setBreadcrumbItems } = useBreadcrumb();
  const { data: categories, isPending, isError } = useForumCategories();

  useEffect(() => {
    setBreadcrumbItems([{ key: "forum", title: t("title"), active: true }]);
  }, [setBreadcrumbItems, t]);

  const renderContent = () => {
    if (isPending) return <Spinner loading={isPending} />;
    if (isError) return <ErrorLoadingCard message={t("errors.loadForum")} />;
    if (categories.length === 0) {
      return (
        <p className="py-8 text-center text-muted-foreground">
          {t("home.empty")}
        </p>
      );
    }

    return (
      <div className="flex flex-col gap-6">
        {categories.map((root) => (
          <CategoryBoard key={root.id} root={root} />
        ))}
      </div>
    );
  };

  return (
    <>
      <Helmet>
        <title>{t("helmet.home.title")}</title>
        <meta name="description" content={t("helmet.home.description")} />
      </Helmet>

      <PageShell>
        <PageHeader title={t("title")}>{t("tagline")}</PageHeader>
        <div className="mx-auto flex max-w-6xl flex-col gap-8">
          {renderContent()}
          <ForumPerms />
        </div>
      </PageShell>
    </>
  );
}
