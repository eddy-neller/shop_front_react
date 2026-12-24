import { useTranslation } from "react-i18next";
import { Navigate, useSearchParams } from "react-router";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import Paginate from "@/components/Paginate";
import Spinner from "@/components/Spinner";
import SignatureCard from "@/features/Guestbook/components/SignatureCard";
import { useSignatures } from "@/features/Guestbook/hooks/useSignatures";
import { readPageParam, setPageParam } from "@/lib/utils/pageParam";

// Messages du livre d'or ; la page courante vit dans l'URL (`?page=2`).
export default function SignatureList() {
  const { t } = useTranslation("guestbook");
  const [searchParams, setSearchParams] = useSearchParams();
  const page = readPageParam(searchParams);
  const { data, isPending, isError } = useSignatures(page);

  const handlePageChange = (nextPage: number) => {
    setSearchParams((params) => setPageParam(params, nextPage));
  };

  if (isPending) return <Spinner loading={isPending} fullscreen />;
  if (isError) return <ErrorLoadingCard message={t("errors.loadEntries")} />;

  // Page au-delà de la fin (vieux lien, messages supprimés) : l'API répond une
  // page vide, à ne pas confondre avec un livre d'or sans message.
  const lastPage = Math.max(data.totalPages, 1);
  if (page > lastPage) {
    const search = setPageParam(searchParams, lastPage).toString();
    return <Navigate to={{ search }} replace />;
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
