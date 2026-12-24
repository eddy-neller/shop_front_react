import { Navigate, useLocation, useSearchParams } from "react-router";
import Spinner from "@/components/Spinner";
import { setPageParam } from "@/lib/utils/pageParam";

interface LastPageRedirectProps {
  readonly totalPages: number;
  // `isFetching` de la requête de la liste.
  readonly isFetching: boolean;
}

// Ramène une liste à sa dernière page quand l'URL en demande une au-delà
// (`isPastLastPage`) : vieux lien, ou dernière page vidée par une suppression.
// Le reste de l'URL (onglet, catégorie, ancre) est gardé.
export default function LastPageRedirect({
  totalPages,
  isFetching,
}: LastPageRedirectProps) {
  const { hash } = useLocation();
  const [searchParams] = useSearchParams();

  // Une page vidée puis remplie de nouveau sort du cache encore vide : on
  // attend sa relecture, sinon elle resterait inaccessible.
  if (isFetching) return <Spinner loading />;

  const search = setPageParam(searchParams, totalPages).toString();
  return <Navigate to={{ search, hash }} replace />;
}
