import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";
import ErrorLoadingCard from "@/components/ErrorLoadingCard";
import LastPageRedirect from "@/components/LastPageRedirect";
import Paginate from "@/components/Paginate";
import Spinner from "@/components/Spinner";
import PartnerCard from "@/features/Partner/components/PartnerCard";
import { usePartners } from "@/features/Partner/hooks/usePartners";
import {
  isPastLastPage,
  readPageParam,
  setPageParam,
} from "@/lib/utils/pageParam";

// Grille des partenaires ; la page courante vit dans l'URL (`?page=2`).
export default function PartnerList() {
  const { t } = useTranslation("partner");
  const [searchParams, setSearchParams] = useSearchParams();
  const page = readPageParam(searchParams);
  const { data, isPending, isFetching, isError } = usePartners(page);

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
      {/* Six partenaires par page : deux ou trois colonnes remplissent toutes les rangées. */}
      <ul
        className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        aria-label={t("list.label")}
      >
        {data.items.map((partner) => (
          <li key={partner.id}>
            <PartnerCard partner={partner} />
          </li>
        ))}
      </ul>
      {pagination}
    </div>
  );
}
