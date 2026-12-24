import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import LastPageRedirect from "@/components/LastPageRedirect";
import Paginate from "@/components/Paginate";
import Spinner from "@/components/Spinner";
import ArticleCard from "@/features/News/components/ArticleCard";
import { useArticles } from "@/features/News/hooks/useArticles";
import {
  isPastLastPage,
  readPageParam,
  setPageParam,
} from "@/lib/utils/pageParam";

// Articles publiés, les plus récents d'abord ; la page vit dans l'URL (`?page=2`).
export default function ArticleList() {
  const { t } = useTranslation("news");
  const [searchParams, setSearchParams] = useSearchParams();
  const page = readPageParam(searchParams);
  const { data, isPending, isFetching, isError } = useArticles(page);

  if (isPending) return <Spinner loading={isPending} fullscreen />;
  if (isError) return <ErrorLoadingCard message={t("errors.loadEntries")} />;

  if (isPastLastPage(page, data.totalPages)) {
    return (
      <LastPageRedirect totalPages={data.totalPages} isFetching={isFetching} />
    );
  }

  if (data.items.length === 0) {
    return (
      <p className="py-8 text-center text-muted-foreground">
        {t("list.empty")}
      </p>
    );
  }

  const pagination = (
    <Paginate
      currentPage={page}
      pageCount={data.totalPages}
      onPageChange={(nextPage) =>
        setSearchParams((params) => setPageParam(params, nextPage))
      }
      previousLabel={t("list.previous")}
      nextLabel={t("list.next")}
    />
  );

  return (
    <div className="space-y-6">
      {pagination}
      <ul className="flex flex-col gap-6" aria-label={t("list.label")}>
        {data.items.map((article) => (
          <li key={article.id}>
            <ArticleCard article={article} />
          </li>
        ))}
      </ul>
      {pagination}
    </div>
  );
}
