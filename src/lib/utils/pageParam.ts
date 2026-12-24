// Page courante d'une liste, gardée dans l'URL (`?page=2`) ; 1 par défaut.
export const readPageParam = (searchParams: URLSearchParams): number => {
  const page = Number(searchParams.get("page"));
  return Number.isInteger(page) && page > 0 ? page : 1;
};

// L'API répond une page vide au-delà de la dernière, à ne pas confondre avec
// une liste sans élément (0 ou 1 page selon l'API, dont on affiche la première).
export const isPastLastPage = (page: number, totalPages: number): boolean =>
  page > Math.max(totalPages, 1);

export const setPageParam = (
  searchParams: URLSearchParams,
  page: number
): URLSearchParams => {
  const next = new URLSearchParams(searchParams);

  if (page <= 1) {
    next.delete("page");
  } else {
    next.set("page", String(page));
  }

  return next;
};

// La page à ajouter à un chemin (`?page=2`) ; rien pour la page 1.
export const pageSearch = (page: number): string => {
  const query = setPageParam(new URLSearchParams(), page).toString();
  return query ? `?${query}` : "";
};
