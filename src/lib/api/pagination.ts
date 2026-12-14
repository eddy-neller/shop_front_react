import type { AxiosResponse } from "axios";

// Page d'une collection API Platform : les éléments dans le corps, les totaux
// dans les en-têtes `X-Total-Count` et `X-Total-Pages`.
export interface PaginatedResult<T> {
  items: T[];
  totalItems: number;
  totalPages: number;
}

const DEFAULT_TOTAL_PAGES = 1;

// Un en-tête Axios peut valoir string, number, string[], null… : on vérifie avant de lire
const readCountHeader = (
  headers: AxiosResponse["headers"],
  name: string,
  fallback: number
): number => {
  const raw: unknown = headers[name];
  const value =
    typeof raw === "number"
      ? raw
      : typeof raw === "string"
        ? Number.parseInt(raw, 10)
        : Number.NaN;

  return Number.isNaN(value) ? fallback : value;
};

export const readPaginationHeaders = <T>(
  items: T[],
  headers: AxiosResponse["headers"]
): PaginatedResult<T> => {
  return {
    items,
    totalItems: readCountHeader(headers, "x-total-count", items.length),
    totalPages: readCountHeader(headers, "x-total-pages", DEFAULT_TOTAL_PAGES),
  };
};
