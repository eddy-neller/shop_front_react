import type { MouseEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
} from "@/components/ui/pagination";
import { cn } from "@/lib/utils";

interface PaginateProps {
  pageCount: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  className?: string;
  previousLabel?: string;
  nextLabel?: string;
}

const PAGINATION_SELECTOR = '[data-slot="pagination"]';

type PageItem = number | "ellipsis-start" | "ellipsis-end";

// Cases affichées au plus, points de suspension compris : une pagination
// complète ne tient pas dans une liste étroite (téléphone, colonne voisine).
const WIDE_ITEMS = 7;
const COMPACT_ITEMS = 5;

const getPageItems = (
  pageCount: number,
  currentPage: number,
  maxItems: number
): PageItem[] => {
  const pages = Array.from({ length: pageCount }, (_, index) => index + 1);

  if (pageCount <= maxItems) {
    return pages;
  }

  // Pages d'affilée à un bout : il reste les points et la page de l'autre bout.
  const edge = maxItems - 2;

  if (currentPage < edge) {
    return [...pages.slice(0, edge), "ellipsis-end", pageCount];
  }

  if (currentPage > pageCount - edge + 1) {
    return [1, "ellipsis-start", ...pages.slice(pageCount - edge)];
  }

  // Voisines de la page courante, de chaque côté.
  const siblings = (maxItems - COMPACT_ITEMS) / 2;

  return [
    1,
    "ellipsis-start",
    ...pages.slice(currentPage - 1 - siblings, currentPage + siblings),
    "ellipsis-end",
    pageCount,
  ];
};

// Rang d'une case, les points se plaçant après la première page et avant la
// dernière.
const itemRank = (item: PageItem, pageCount: number): number => {
  if (item === "ellipsis-start") return 1.5;
  if (item === "ellipsis-end") return pageCount - 0.5;
  return item;
};

// Une liste porte une pagination en haut et une en bas : depuis celle du bas,
// on revient à celle du haut, au début de la nouvelle page.
const scrollToTopPagination = (link: HTMLElement) => {
  const pagination = link.closest(PAGINATION_SELECTOR);
  const topPagination = pagination?.parentElement?.querySelector(
    `:scope > ${PAGINATION_SELECTOR}`
  );

  if (topPagination && topPagination !== pagination) {
    topPagination.scrollIntoView?.();
  }
};

export default function Paginate({
  pageCount,
  currentPage,
  onPageChange,
  className,
  previousLabel = "Previous",
  nextLabel = "Next",
}: PaginateProps) {
  if (pageCount <= 1) {
    return null;
  }

  const activePage = Math.min(Math.max(currentPage, 1), pageCount);
  const wideItems = getPageItems(pageCount, activePage, WIDE_ITEMS);
  const compactItems = getPageItems(pageCount, activePage, COMPACT_ITEMS);
  // Une seule liste pour les deux formes : le CSS masque les cases en trop
  // selon la largeur du conteneur (`@container`), pas celle de l'écran.
  const pageItems = [...new Set([...wideItems, ...compactItems])].sort(
    (a, b) => itemRank(a, pageCount) - itemRank(b, pageCount)
  );

  const handlePageChange = (
    event: MouseEvent<HTMLAnchorElement>,
    page: number
  ) => {
    event.preventDefault();

    if (page === activePage || page < 1 || page > pageCount) {
      return;
    }

    scrollToTopPagination(event.currentTarget);
    onPageChange(page);
  };

  return (
    <Pagination className={cn("@container scroll-mt-24", className)}>
      <PaginationContent>
        <PaginationItem>
          <PaginationLink
            href="#"
            size="default"
            aria-disabled={activePage === 1}
            className={cn(
              "gap-1 pl-2.5",
              activePage === 1 && "pointer-events-none opacity-50"
            )}
            onClick={(event) => handlePageChange(event, activePage - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="@max-lg:sr-only">{previousLabel}</span>
          </PaginationLink>
        </PaginationItem>

        {pageItems.map((item) => (
          <PaginationItem
            key={item}
            className={cn(
              !compactItems.includes(item) && "@max-lg:hidden",
              !wideItems.includes(item) && "@lg:hidden"
            )}
          >
            {typeof item === "number" ? (
              <PaginationLink
                href="#"
                isActive={item === activePage}
                aria-label={`Page ${item}`}
                onClick={(event) => handlePageChange(event, item)}
              >
                {item}
              </PaginationLink>
            ) : (
              <PaginationEllipsis />
            )}
          </PaginationItem>
        ))}

        <PaginationItem>
          <PaginationLink
            href="#"
            size="default"
            aria-disabled={activePage === pageCount}
            className={cn(
              "gap-1 pr-2.5",
              activePage === pageCount && "pointer-events-none opacity-50"
            )}
            onClick={(event) => handlePageChange(event, activePage + 1)}
          >
            <span className="@max-lg:sr-only">{nextLabel}</span>
            <ChevronRight className="h-4 w-4" />
          </PaginationLink>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
