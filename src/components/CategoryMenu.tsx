import { useMemo, useState } from "react";
import {
  getBackendOptions,
  MultiBackend,
  NodeModel,
  Tree,
} from "@minoru/react-dnd-treeview";
import { DndProvider } from "react-dnd";
import { coupeMot, truncate } from "@/lib/utils/helper";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronRight, List } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import type { BaseCategory } from "@/lib/utils/category-tree";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface CategoryNodeData {
  count: number;
  // Pastilles d'une catégorie qui a des enfants, quand le module les fournit.
  childCount?: number;
  branchCount?: number;
}

type CategoryNode = NodeModel<CategoryNodeData>;

// Config statique : la recréer à chaque rendu réinitialiserait le backend dnd.
const dndBackendOptions = getBackendOptions();

interface CategoryCounters<T extends BaseCategory> {
  getCount: (category: T) => number;
  getChildCount?: (category: T) => number;
  getBranchCount?: (category: T) => number;
}

const toNode = <T extends BaseCategory>(
  category: T,
  parent: CategoryNode["parent"],
  { getCount, getChildCount, getBranchCount }: CategoryCounters<T>
): CategoryNode => ({
  id: category.id,
  text: truncate(coupeMot(category.title, 15), 25),
  parent,
  droppable: category.hasChildren,
  data: {
    count: getCount(category),
    ...(category.hasChildren && {
      childCount: getChildCount?.(category),
      branchCount: getBranchCount?.(category),
    }),
  },
});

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
  // Seul vrai état : les sous-catégories chargées à la demande. Les racines se
  // calculent depuis la prop, à chaque rendu.
  const [loadedChildren, setLoadedChildren] = useState<CategoryNode[]>([]);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());

  // Nouvelle liste (ex. changement de langue) : les sous-catégories chargées
  // sont périmées. Ajustement pendant le rendu plutôt que dans un effet ;
  // `generation` remonte l'arbre pour le refermer.
  const [source, setSource] = useState({
    categories: rawCategories,
    generation: 0,
  });
  if (source.categories !== rawCategories) {
    setSource((prev) => ({
      categories: rawCategories,
      generation: prev.generation + 1,
    }));
    setLoadedChildren([]);
    setExpandedNodes(new Set());
  }

  const counters = useMemo(
    () => ({ getCount, getChildCount, getBranchCount }),
    [getCount, getChildCount, getBranchCount]
  );

  const tree = useMemo(
    () => [
      ...rawCategories.map((category) => toNode(category, 0, counters)),
      ...loadedChildren,
    ],
    [rawCategories, loadedChildren, counters]
  );

  const loadChildrenMutation = useMutation({
    mutationFn: (parentId: string) => getCategoryChildren(parentId),
    onSuccess: (children: T[], parentId: string) => {
      const newChildren = children
        .map((child) => toNode(child, parentId, counters))
        .sort((a, b) => a.text.localeCompare(b.text));

      setLoadedChildren((prev) => [
        ...prev,
        ...newChildren.filter(
          (child) => !prev.some((node) => String(node.id) === String(child.id))
        ),
      ]);
      setExpandedNodes((prev) => new Set(prev).add(String(parentId)));
    },
  });

  const handleToggle = (node: CategoryNode, isOpen: boolean) => {
    if (isOpen && !expandedNodes.has(node.id as string)) {
      loadChildrenMutation.mutate(node.id as string);
    }
  };

  return (
    <Card>
      <CardHeader className="flex-row items-center gap-2 space-y-0 p-4">
        <List className="size-4 shrink-0" aria-hidden="true" />
        <b className="leading-none">{t("categoryMenu.title")}</b>
      </CardHeader>
      <CardContent className="py-2 pl-2 pr-4">
        <DndProvider backend={MultiBackend} options={dndBackendOptions}>
          <Tree
            key={source.generation}
            tree={tree}
            rootId={0}
            sort
            onDrop={() => {}}
            rootProps={{
              "aria-label": t("categoryMenu.treeAria"),
            }}
            render={(node, { depth, isOpen, onToggle }) => (
              <div
                className="flex items-center"
                style={{ marginLeft: depth * 15 }}
              >
                {node.droppable && (
                  <button
                    type="button"
                    onClick={() => {
                      handleToggle(node, !isOpen);
                      onToggle();
                    }}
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
                      selectedCategoryId === node.id &&
                        "bg-[#0d6efd] text-white"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectCategory(String(node.id))}
                      className="mx-2 my-1 cursor-pointer border-0 bg-transparent p-0 text-left"
                      aria-label={t("categoryMenu.selectAria", { id: node.id })}
                      aria-current={
                        selectedCategoryId === node.id ? "true" : undefined
                      }
                    >
                      {node.text}
                    </button>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    {node.data?.childCount !== undefined && (
                      <CountBadge
                        count={node.data.childCount}
                        label={t("categoryMenu.childCount", {
                          count: node.data.childCount,
                        })}
                        variant="warning"
                      />
                    )}
                    {node.data?.branchCount !== undefined && (
                      <CountBadge
                        count={node.data.branchCount}
                        label={t("categoryMenu.branchCount", {
                          count: node.data.branchCount,
                        })}
                        variant="success"
                      />
                    )}
                    <Badge variant="default" className="rounded-full">
                      {node.data?.count}
                    </Badge>
                  </div>
                </div>
              </div>
            )}
          />
        </DndProvider>
      </CardContent>
    </Card>
  );
};

export default CategoryMenu;
