import { useMemo, useState } from "react";
import { coupeMot, truncate } from "@/lib/utils/helper";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronRight, List } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import type { BaseCategory } from "@/lib/utils/category-tree";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface CategoryNode {
  id: string;
  text: string;
  hasChildren: boolean;
  count: number;
  // Pastilles d'une catégorie qui a des enfants, quand le module les fournit.
  childCount?: number;
  branchCount?: number;
}

interface CategoryCounters<T extends BaseCategory> {
  getCount: (category: T) => number;
  getChildCount?: (category: T) => number;
  getBranchCount?: (category: T) => number;
}

const toNode = <T extends BaseCategory>(
  category: T,
  { getCount, getChildCount, getBranchCount }: CategoryCounters<T>
): CategoryNode => ({
  id: category.id,
  text: truncate(coupeMot(category.title, 15), 25),
  hasChildren: category.hasChildren,
  count: getCount(category),
  ...(category.hasChildren && {
    childCount: getChildCount?.(category),
    branchCount: getBranchCount?.(category),
  }),
});

// Catégories à enfants d'abord, puis par libellé.
const compareNodes = (a: CategoryNode, b: CategoryNode) => {
  if (a.hasChildren !== b.hasChildren) {
    return a.hasChildren ? -1 : 1;
  }
  if (a.text === b.text) {
    return 0;
  }
  return a.text < b.text ? -1 : 1;
};

const toSortedNodes = <T extends BaseCategory>(
  categories: readonly T[],
  counters: CategoryCounters<T>
) =>
  categories.map((category) => toNode(category, counters)).sort(compareNodes);

// Nombre d'une pastille, avec son sens pour un lecteur d'écran.
const CountBadge = ({
  count,
  label,
  variant,
}: {
  count: number;
  label: string;
  variant: "warning" | "success";
}) => (
  <Badge variant={variant} className="rounded-full" title={label}>
    <span aria-hidden="true">{count}</span>
    <span className="sr-only">{label}</span>
  </Badge>
);

interface CategoryMenuProps<T extends BaseCategory> {
  readonly rawCategories: readonly T[];
  getCategoryChildren: (id: string) => Promise<T[]>;
  // Nombre de la pastille bleue (produits, images…). Stable, comme les deux
  // suivants, ou chaque rendu reconstruit l'arbre.
  getCount: (category: T) => number;
  // Pastille jaune, sur une catégorie qui a des enfants : ses sous-catégories.
  getChildCount?: (category: T) => number;
  // Pastille verte : les éléments rangés dans ses sous-catégories.
  getBranchCount?: (category: T) => number;
  // Sélection détenue par le parent : le menu l'affiche et signale un clic.
  selectedCategoryId: string | null;
  onSelectCategory: (id: string) => void;
}

const CategoryMenu = <T extends BaseCategory>({
  rawCategories,
  getCategoryChildren,
  getCount,
  getChildCount,
  getBranchCount,
  selectedCategoryId,
  onSelectCategory,
}: CategoryMenuProps<T>) => {
  const { t } = useTranslation("common");
  // Seul vrai état : les sous-catégories chargées à la demande, par parent, et
  // les catégories ouvertes. Les nœuds se calculent à chaque rendu.
  const [loadedChildren, setLoadedChildren] = useState<
    ReadonlyMap<string, readonly T[]>
  >(() => new Map());
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(() => new Set());

  // Nouvelle liste (ex. changement de langue) : les sous-catégories chargées
  // sont périmées et l'arbre se referme. Ajustement pendant le rendu plutôt
  // que dans un effet.
  const [categories, setCategories] = useState(rawCategories);
  if (categories !== rawCategories) {
    setCategories(rawCategories);
    setLoadedChildren(new Map());
    setOpenIds(new Set());
  }

  const counters = useMemo(
    () => ({ getCount, getChildCount, getBranchCount }),
    [getCount, getChildCount, getBranchCount]
  );

  const rootNodes = useMemo(
    () => toSortedNodes(rawCategories, counters),
    [rawCategories, counters]
  );

  const childNodes = useMemo(
    () =>
      new Map(
        [...loadedChildren].map(([parentId, children]) => [
          parentId,
          toSortedNodes(children, counters),
        ])
      ),
    [loadedChildren, counters]
  );

  const loadChildrenMutation = useMutation({
    mutationFn: (parentId: string) => getCategoryChildren(parentId),
    onSuccess: (children: T[], parentId: string) => {
      setLoadedChildren((prev) => new Map(prev).set(parentId, children));
    },
  });

  const toggle = (id: string) => {
    if (!openIds.has(id) && !loadedChildren.has(id)) {
      loadChildrenMutation.mutate(id);
    }
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) {
        next.add(id);
      }
      return next;
    });
  };

  const renderNode = (node: CategoryNode, depth: number) => {
    const isOpen = openIds.has(node.id);
    const isSelected = selectedCategoryId === node.id;
    const children = isOpen ? childNodes.get(node.id) : undefined;

    return (
      <li key={node.id}>
        <div className="flex items-center" style={{ marginLeft: depth * 15 }}>
          {node.hasChildren && (
            <button
              type="button"
              onClick={() => toggle(node.id)}
              className="cursor-pointer border-0 bg-transparent p-0"
              aria-label={t("categoryMenu.expandAria", { id: node.id })}
            >
              {isOpen ? (
                <ChevronDown className="size-4" />
              ) : (
                <ChevronRight className="size-4" />
              )}
            </button>
          )}
          <div className="flex w-full items-center justify-between pb-1">
            <div
              className={cn(
                "rounded-[5px] hover:bg-[#0d6efd] hover:text-white",
                isSelected && "bg-[#0d6efd] text-white"
              )}
            >
              <button
                type="button"
                onClick={() => onSelectCategory(node.id)}
                className="mx-2 my-1 cursor-pointer border-0 bg-transparent p-0 text-left"
                aria-label={t("categoryMenu.selectAria", { id: node.id })}
                aria-current={isSelected ? "true" : undefined}
              >
                {node.text}
              </button>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {node.childCount !== undefined && (
                <CountBadge
                  count={node.childCount}
                  label={t("categoryMenu.childCount", {
                    count: node.childCount,
                  })}
                  variant="warning"
                />
              )}
              {node.branchCount !== undefined && (
                <CountBadge
                  count={node.branchCount}
                  label={t("categoryMenu.branchCount", {
                    count: node.branchCount,
                  })}
                  variant="success"
                />
              )}
              <Badge variant="default" className="rounded-full">
                {node.count}
              </Badge>
            </div>
          </div>
        </div>
        {children && children.length > 0 && (
          <ul role="list">
            {children.map((child) => renderNode(child, depth + 1))}
          </ul>
        )}
      </li>
    );
  };

  return (
    <Card className="gap-0 py-0">
      <CardHeader className="flex flex-row items-center gap-2 p-4">
        <List className="size-4 shrink-0" aria-hidden="true" />
        <b className="leading-none">{t("categoryMenu.title")}</b>
      </CardHeader>
      <CardContent className="py-2 pl-2 pr-4">
        {/* role="list" : Safari retire la sémantique d'une liste sans puces. */}
        <ul role="list" aria-label={t("categoryMenu.treeAria")}>
          {rootNodes.map((node) => renderNode(node, 0))}
        </ul>
      </CardContent>
    </Card>
  );
};

export default CategoryMenu;
