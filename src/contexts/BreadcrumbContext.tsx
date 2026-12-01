import { ReactNode, createContext, useContext, useMemo, useState } from "react";
import { LinkProps } from "react-router-dom";

interface BreadcrumbItemType {
  key: string;
  linkAs?: React.ElementType;
  linkProps?: LinkProps;
  active?: boolean;
  title: string;
}

interface BreadcrumbActions {
  setBreadcrumbItems: (items: BreadcrumbItemType[]) => void;
}

/**
 * Contexte scindé en deux : les pages n'écrivent que le fil d'Ariane, seul
 * MainLayout le lit. Les garder séparés évite de réveiller les ~19 pages
 * abonnées à chaque changement d'items.
 */
const BreadcrumbItemsContext = createContext<BreadcrumbItemType[] | undefined>(
  undefined
);
BreadcrumbItemsContext.displayName = "BreadcrumbItemsContext";

const BreadcrumbActionsContext = createContext<BreadcrumbActions | undefined>(
  undefined
);
BreadcrumbActionsContext.displayName = "BreadcrumbActionsContext";

/** Écriture du fil d'Ariane. Identité stable : ne provoque aucun re-render. */
export const useBreadcrumb = () => {
  const ctx = useContext(BreadcrumbActionsContext);
  if (!ctx)
    throw new Error("useBreadcrumb must be used within a BreadcrumbProvider");
  return ctx;
};

/** Lecture du fil d'Ariane. Réservé au layout qui l'affiche. */
export const useBreadcrumbItems = () => {
  const ctx = useContext(BreadcrumbItemsContext);
  if (!ctx)
    throw new Error(
      "useBreadcrumbItems must be used within a BreadcrumbProvider"
    );
  return ctx;
};

interface BreadcrumbProviderProps {
  children: ReactNode;
}

export const BreadcrumbProvider: React.FC<BreadcrumbProviderProps> = ({
  children,
}) => {
  const [breadcrumbItems, setBreadcrumbItems] = useState<BreadcrumbItemType[]>(
    []
  );

  // Le setter de useState est stable : la valeur ne change jamais d'identité.
  const actions = useMemo(() => ({ setBreadcrumbItems }), []);

  return (
    <BreadcrumbActionsContext.Provider value={actions}>
      <BreadcrumbItemsContext.Provider value={breadcrumbItems}>
        {children}
      </BreadcrumbItemsContext.Provider>
    </BreadcrumbActionsContext.Provider>
  );
};
