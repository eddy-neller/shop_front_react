import type { AxiosResponse } from "axios";
import httpClient from "@/lib/api/httpClient";
import type {
  CategoryListParams,
  PaginatedResult,
  ProductListParams,
  ShopCategory,
  ShopProductDetail,
  ShopProductSummary,
} from "@/features/Shop/types/catalog";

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

const readPaginationHeaders = <T>(
  items: T[],
  headers: AxiosResponse["headers"]
): PaginatedResult<T> => {
  return {
    items,
    totalItems: readCountHeader(headers, "x-total-count", items.length),
    totalPages: readCountHeader(headers, "x-total-pages", DEFAULT_TOTAL_PAGES),
  };
};

export const getCategories = async (
  params: CategoryListParams
): Promise<ShopCategory[]> => {
  const response = await httpClient.get<ShopCategory[]>("/shop/categories", {
    params,
  });

  return response.data;
};

export const getCategory = async (id: string): Promise<ShopCategory> => {
  const response = await httpClient.get<ShopCategory>(`/shop/categories/${id}`);

  return response.data;
};

export const getCategoryChildren = async (
  parentId: string
): Promise<ShopCategory[]> => {
  return getCategories({
    parent: parentId,
    itemsPerPage: 100,
    order: { title: "asc" },
  });
};

export const getProducts = async (
  params: ProductListParams
): Promise<PaginatedResult<ShopProductSummary>> => {
  const response = await httpClient.get<ShopProductSummary[]>(
    "/shop/products",
    {
      params,
    }
  );

  return readPaginationHeaders(response.data, response.headers);
};

export const getProduct = async (id: string): Promise<ShopProductDetail> => {
  const response = await httpClient.get<ShopProductDetail>(
    `/shop/products/${id}`
  );

  return response.data;
};
