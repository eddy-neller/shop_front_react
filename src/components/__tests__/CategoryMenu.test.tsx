import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CategoryMenu from "@/components/CategoryMenu";
import mockShopCategories from "@/features/Shop/__tests__/fixtures/categories.json";
import rawTranslatedCategories from "@/features/Shop/__tests__/fixtures/categories-fr.json";
import rawChildCategories from "@/features/Shop/__tests__/fixtures/categories-children.json";
import type { ShopCategory } from "@/features/Shop/types/catalog";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";

const mockRawCategories = vi.fn<() => ShopCategory[]>();
const mockGetCategoryChildren = vi.fn();
const onSelectCategory = vi.fn();
const countProducts = (category: ShopCategory) => category.nbProduct;

describe("CategoryMenu", () => {
  const shopCategories: ShopCategory[] = mockShopCategories;
  const translatedCategories = rawTranslatedCategories as ShopCategory[];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const setup = (selectedCategoryId: string | null = null) => {
    mockRawCategories.mockReturnValue(shopCategories);

    renderComponentQuery(
      <CategoryMenu
        rawCategories={mockRawCategories()}
        getCategoryChildren={mockGetCategoryChildren}
        getCount={countProducts}
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={onSelectCategory}
      />
    );
  };

  it("renders the gallery categories menu", async () => {
    setup();

    await waitFor(() => {
      const menuContainer = screen.getByRole("list", {
        name: /tree category menu/i,
      });
      expect(menuContainer).toBeInTheDocument();
    });

    const categories = screen.getAllByRole("button", {
      name: /select category/i,
    });
    expect(categories.length).toBeGreaterThan(0);
  });

  it("handles category selection", async () => {
    setup();

    const regex = new RegExp(`select category ${shopCategories[0].id}`, "i");
    const category = screen.getByRole("button", {
      name: regex,
    });

    await userEvent.click(category);

    await waitFor(() => {
      expect(onSelectCategory).toHaveBeenCalledWith(shopCategories[0].id);
    });
  });

  it("renders the active state if category id matches selectedCategoryId", async () => {
    setup(shopCategories[0].id);

    const regex = new RegExp(`select category ${shopCategories[0].id}`, "i");
    const category = screen.getByRole("button", {
      name: regex,
    });
    expect(category).toHaveAttribute("aria-current", "true");
  });

  it("loads and renders child categories when a category is expanded once", async () => {
    const parentCategory = shopCategories[0];
    const childCategories = rawChildCategories as ShopCategory[];

    mockGetCategoryChildren.mockResolvedValue(childCategories);
    setup();

    const expandButton = screen.getByRole("button", {
      name: new RegExp(`expand category ${parentCategory.id}`, "i"),
    });

    await userEvent.click(expandButton);

    await waitFor(() => {
      expect(mockGetCategoryChildren).toHaveBeenCalledWith(parentCategory.id);
      expect(
        screen.getByRole("button", { name: /select category child-alpha/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /select category child-zulu/i })
      ).toBeInTheDocument();
    });

    const alphaCategory = screen.getByRole("button", {
      name: /select category child-alpha/i,
    });
    const zuluCategory = screen.getByRole("button", {
      name: /select category child-zulu/i,
    });

    expect(alphaCategory).toHaveTextContent("Alpha Accessories");
    expect(zuluCategory).toHaveTextContent("Zulu Cases");
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("9")).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", {
        name: new RegExp(`expand category ${parentCategory.id}`, "i"),
      })
    );
    await userEvent.click(
      screen.getByRole("button", {
        name: new RegExp(`expand category ${parentCategory.id}`, "i"),
      })
    );

    expect(mockGetCategoryChildren).toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole("button", {
        name: /expand category child-zulu/i,
      })
    ).toBeInTheDocument();
  });

  it("should list the categories with children first, then by title", async () => {
    const user = userEvent.setup();
    // Alpha, sans enfants, arrive en premier : le tri doit le faire passer après.
    mockGetCategoryChildren.mockResolvedValue(
      [...rawChildCategories].reverse()
    );
    setup();

    await user.click(
      screen.getByRole("button", {
        name: new RegExp(`expand category ${shopCategories[0].id}`, "i"),
      })
    );

    const childList = await screen.findByRole("list", { name: "" });
    const titles = within(childList)
      .getAllByRole("button", { name: /select category/i })
      .map((button) => button.textContent);
    expect(titles).toEqual(["Zulu Cases", "Alpha Accessories"]);
  });

  it("should hide the child categories when the category is collapsed", async () => {
    const user = userEvent.setup();
    mockGetCategoryChildren.mockResolvedValue(rawChildCategories);
    setup();
    const toggle = () =>
      user.click(
        screen.getByRole("button", {
          name: new RegExp(`expand category ${shopCategories[0].id}`, "i"),
        })
      );

    await toggle();
    expect(
      await screen.findByRole("button", {
        name: /select category child-alpha/i,
      })
    ).toBeInTheDocument();

    await toggle();
    expect(
      screen.queryByRole("button", { name: /select category child-alpha/i })
    ).not.toBeInTheDocument();
  });

  it("should label only the root list of the tree", async () => {
    const user = userEvent.setup();
    mockGetCategoryChildren.mockResolvedValue(rawChildCategories);
    setup();

    await user.click(
      screen.getByRole("button", {
        name: new RegExp(`expand category ${shopCategories[0].id}`, "i"),
      })
    );
    await screen.findByRole("button", { name: /select category child-alpha/i });

    expect(
      screen.getAllByRole("list", { name: /tree category menu/i })
    ).toHaveLength(1);
  });

  // Changement de langue : la requête renvoie un nouveau tableau de catégories.
  it("should reload child categories after the categories are refreshed", async () => {
    const user = userEvent.setup();
    const parent = shopCategories[0];
    const translatedParent = translatedCategories[0];
    mockGetCategoryChildren
      .mockResolvedValueOnce(parent.children)
      .mockResolvedValueOnce(translatedParent.children);

    const { rerender } = renderComponentQuery(
      <CategoryMenu
        rawCategories={shopCategories}
        getCategoryChildren={mockGetCategoryChildren}
        getCount={countProducts}
        selectedCategoryId={null}
        onSelectCategory={onSelectCategory}
      />
    );
    const expandParent = () =>
      user.click(
        screen.getByRole("button", {
          name: new RegExp(`expand category ${parent.id}`, "i"),
        })
      );
    const childButton = () =>
      screen.queryByRole("button", {
        name: new RegExp(`select category ${parent.children?.[0].id}`, "i"),
      });

    await expandParent();
    await waitFor(() => expect(childButton()).toBeInTheDocument());

    rerender(
      <CategoryMenu
        rawCategories={translatedCategories}
        getCategoryChildren={mockGetCategoryChildren}
        getCount={countProducts}
        selectedCategoryId={null}
        onSelectCategory={onSelectCategory}
      />
    );

    expect(await screen.findByText(translatedParent.title)).toBeInTheDocument();
    await expandParent();

    await waitFor(() => expect(childButton()).toBeInTheDocument());
    expect(mockGetCategoryChildren).toHaveBeenCalledTimes(2);
  });
});
