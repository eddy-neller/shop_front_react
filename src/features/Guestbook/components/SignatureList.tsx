import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import LastPageRedirect from "@/components/LastPageRedirect";
import Paginate from "@/components/Paginate";
import Spinner from "@/components/Spinner";
import SignatureCard from "@/features/Guestbook/components/SignatureCard";
import { useSignatures } from "@/features/Guestbook/hooks/useSignatures";
import {
  isPastLastPage,
  readPageParam,
  setPageParam,
} from "@/lib/utils/pageParam";

// Messages du livre d'or ; la page courante vit dans l'URL (`?page=2`).
export default function SignatureList() {
  const { t } = useTranslation("guestbook");
  const [searchParams, setSearchParams] = useSearchParams();
  const page = readPageParam(searchParams);
  const { data, isPending, isFetching, isError } = useSignatures(page);

  const handlePageChange = (nextPage: number) => {
    setSearchParams((params) => setPageParam(params, nextPage));
  };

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

  const pagination = data.totalPages > 1 && (
    <Paginate
      currentPage={page}
      pageCount={data.totalPages}
      onPageChange={handlePageChange}
      previousLabel={t("list.previous")}
      nextLabel={t("list.next")}
    />
  );

  return (
    <div className="space-y-6">
      {pagination}
      <ul className="space-y-4" aria-label={t("list.label")}>
        {data.items.map((signature) => (
          <li key={signature.id}>
            <SignatureCard signature={signature} />
          </li>
        ))}
      </ul>
      {pagination}
    </div>
  );
}
