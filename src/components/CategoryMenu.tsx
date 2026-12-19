import { useMemo, useState } from "react";
import {
  getBackendOptions,
  MultiBackend,
  NodeModel,
  Tree,
} from "@minoru/react-dnd-treeview";
import { DndProvider } from "react-dnd";
import { coupeMot, truncate } from "@/lib/utils/helper";
import { FaCaretDown, FaCaretRight, FaList } from "react-icons/fa";
import { useMutation } from "@tanstack/react-query";
import type { BaseCategory } from "@/lib/utils/category-tree";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type CategoryNode = NodeModel<{ count: number }>;

// Config statique : la recréer à chaque rendu réinitialiserait le backend dnd.
const dndBackendOptions = getBackendOptions();

const toNode = (
  category: BaseCategory,
  parent: CategoryNode["parent"],
  count: number
): CategoryNode => ({
  id: category.id,
  text: truncate(coupeMot(category.title, 15), 25),
  parent,
  droppable: category.hasChildren,
  data: { count },
});

interface CategoryMenuProps<T extends BaseCategory> {
  readonly rawCategories: readonly T[];
  getCategoryChildren: (id: string) => Promise<T[]>;
  // Nombre de la pastille (produits, images…). Stable, ou chaque rendu
  // reconstruit l'arbre.
  getCount: (category: T) => number;
  // Sélection détenue par le parent : le menu l'affiche et signale un clic.
  selectedCategoryId: string | null;
  onSelectCategory: (id: string) => void;
}

const CategoryMenu = <T extends BaseCategory>({
  rawCategories,
  getCategoryChildren,
  getCount,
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

  const tree = useMemo(
    () => [
      ...rawCategories.map((category) =>
        toNode(category, 0, getCount(category))
      ),
      ...loadedChildren,
    ],
    [rawCategories, loadedChildren, getCount]
  );

  const loadChildrenMutation = useMutation({
    mutationFn: (parentId: string) => getCategoryChildren(parentId),
    onSuccess: (children: T[], parentId: string) => {
      const newChildren = children
        .map((child) => toNode(child, parentId, getCount(child)))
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
        <FaList className="shrink-0" aria-hidden="true" />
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
            classes={{
              container: "tree-list",
            }}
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
                    {isOpen ? <FaCaretDown /> : <FaCaretRight />}
                  </button>
                )}
                <div className="flex w-full items-center justify-between pb-1">
                  <div
                    className={`custom-hover${
                      selectedCategoryId === node.id ? " active" : ""
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectCategory(String(node.id))}
                      className="mx-2 my-1 cursor-pointer border-0 bg-transparent p-0 text-left"
                      aria-label={t("categoryMenu.selectAria", { id: node.id })}
                    >
                      {node.text}
                    </button>
                  </div>
                  <Badge variant="default" className="rounded-full">
                    {node.data?.count}
                  </Badge>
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
