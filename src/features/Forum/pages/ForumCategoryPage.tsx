import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import Spinner from "@/components/Spinner";
import PageHeader from "@/components/layout/PageHeader";
import PageShell from "@/components/layout/PageShell";
import AddItemButton from "@/features/Auth/components/AddItemButton";
import CategoryCard from "@/features/Forum/components/Category/CategoryCard";
import CategoryRow from "@/features/Forum/components/Category/CategoryRow";
import ForumPerms from "@/features/Forum/components/ForumPerms";
import TopicLegend from "@/features/Forum/components/Topic/TopicLegend";
import TopicList from "@/features/Forum/components/Topic/TopicList";
import { useForumCategories } from "@/features/Forum/hooks/useForum";
import { findCategory, forumCrumbs } from "@/features/Forum/utils/categoryTree";
import { SubjectType } from "@/lib/utils/ability";

// Une catégorie (les thèmes d'en_develop) : ses sous-catégories, puis ses
// sujets et ceux de ses sous-catégories.
export default function ForumCategoryPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation("forum");
  const { setBreadcrumbItems } = useBreadcrumb();
  const { data: categories, isPending, isError } = useForumCategories();
  const place = categories ? findCategory(categories, id) : undefined;

  useEffect(() => {
    const crumbPlace = categories ? findCategory(categories, id) : undefined;
    setBreadcrumbItems(forumCrumbs(t("title"), crumbPlace, false));
  }, [categories, id, setBreadcrumbItems, t]);

  if (isPending) return <Spinner loading={isPending} fullscreen />;
  if (isError || !place) {
    return (
      <PageShell>
        <ErrorLoadingCard
          message={isError ? t("errors.loadForum") : t("errors.loadCategory")}
        />
      </PageShell>
    );
  }

  const { category } = place;
  const children = "children" in category ? category.children : [];

  return (
    <>
      <Helmet>
        <title>{t("helmet.category.title", { name: category.name })}</title>
        <meta
          name="description"
          content={category.description ?? category.name}
        />
      </Helmet>

      <PageShell>
        <PageHeader title={category.name}>{category.description}</PageHeader>
        <div className="mx-auto flex max-w-6xl flex-col gap-8">
          {children.length > 0 && (
            <CategoryCard
              title={t("category.subcategories")}
              label={t("category.subcategories")}
            >
              {children.map((child) => (
                <CategoryRow key={child.id} category={child} />
              ))}
            </CategoryCard>
          )}
          <AddItemButton
            permission={SubjectType.FORUM_TOPIC}
            to={`/forum/category/${category.id}/add`}
            buttonText={t("category.addButton.label")}
            message={t("category.addButton.message")}
          />
          <TopicList categoryId={category.id} />
          <div className="flex flex-wrap justify-between gap-4">
            <TopicLegend />
            <ForumPerms />
          </div>
        </div>
      </PageShell>
    </>
  );
}
