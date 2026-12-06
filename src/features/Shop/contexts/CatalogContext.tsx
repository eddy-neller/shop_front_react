import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
} from "react";
import { useSearchParams } from "react-router-dom";

export interface CategoryContextValue {
  setSelectedCategoryId: (id: string | null) => void;
  selectedCategoryId: string | null;
}

const CatalogContext = createContext<CategoryContextValue | undefined>(
  undefined
);
CatalogContext.displayName = "CatalogContext";

interface CatalogProviderProps {
  children: ReactNode;
}

export const CatalogProvider = ({ children }: CatalogProviderProps) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategoryId = searchParams.get("cat");

  const setSelectedCategoryId = useCallback(
    (id: string | null) => {
      setSearchParams((params) => {
        const nextParams = new URLSearchParams(params);

        if (id) {
          nextParams.set("cat", id);
        } else {
          nextParams.delete("cat");
        }

        nextParams.delete("page");
        return nextParams;
      });
    },
    [setSearchParams]
  );

  // Mémoïsé : useSearchParams change à chaque query param (dont ?page=),
  // ce qui rejouerait tout l'arbre de CategoryMenu sans raison.
  const value = useMemo(
    () => ({ selectedCategoryId, setSelectedCategoryId }),
    [selectedCategoryId, setSelectedCategoryId]
  );

  return (
    <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
  );
};

export const useCatalogContext = (): CategoryContextValue => {
  const context = useContext(CatalogContext);
  if (!context) {
    throw new Error("useCatalogContext must be used within a CatalogProvider");
  }

  return context;
};
