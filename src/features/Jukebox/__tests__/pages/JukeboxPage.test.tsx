import "@/lib/utils/tests/mocks/mockAuthHelper";
import {
  act,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderPage } from "@/lib/utils/tests/renderPage";
import { makeAxiosError } from "@/lib/utils/tests/axiosHelper";
import rawCategories from "@/features/Jukebox/__tests__/fixtures/categories.json";
import rawChildren from "@/features/Jukebox/__tests__/fixtures/categories-children.json";
import rawCategory from "@/features/Jukebox/__tests__/fixtures/category.json";
import rawSongs from "@/features/Jukebox/__tests__/fixtures/songs.json";
import type {
  JukeboxCategory,
  JukeboxCategorySummary,
  JukeboxSong,
} from "@/features/Jukebox/types/jukebox";
vi.mock("@/features/Jukebox/lib/api/jukebox", () => ({
  CATEGORIES_PER_MENU: 100,
  getCategories: vi.fn(),
  getCategory: vi.fn(),
  getSongs: vi.fn(),
  listenSong: vi.fn(),
}));
import {
  getCategories,
  getCategory,
  getSongs,
  listenSong,
} from "@/features/Jukebox/lib/api/jukebox";

const categories = rawCategories as JukeboxCategorySummary[];
const children = rawChildren as JukeboxCategorySummary[];
const category = rawCategory as JukeboxCategory;
const songs = rawSongs as JukeboxSong[];
const rock = categories[2];

describe("JukeboxPage", () => {
  // renderPage garde un seul QueryClient : chaque test repart d'un cache vide.
  let view: ReturnType<typeof renderPage> | undefined;
  const setup = (path = "/jukebox") => (view = renderPage(path));

  afterEach(() => view?.queryClient.clear());

  const lastSongPage = () => vi.mocked(getSongs).mock.lastCall?.[0].page;
  const pills = () =>
    screen.getByRole("navigation", { name: "Jukebox categories" });

  beforeEach(() => {
    // jsdom ne joue aucun média.
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockReturnValue();
    vi.mocked(getCategories).mockImplementation((params) =>
      Promise.resolve(params.parent ? children : categories)
    );
    vi.mocked(getCategory).mockImplementation((id) =>
      Promise.resolve(
        id === rock.id
          ? {
              ...category,
              ...rock,
              description: undefined,
              ancestors: [],
              children: [],
              updatedAt: rock.createdAt,
            }
          : category
      )
    );
    vi.mocked(getSongs).mockResolvedValue({
      items: songs,
      totalItems: 33,
      totalPages: 2,
    });
    vi.mocked(listenSong).mockResolvedValue(undefined);
  });

  it("should render the title, helmet and breadcrumb", async () => {
    setup();

    expect(
      await screen.findByRole("heading", { level: 1, name: "Jukebox" })
    ).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe("E.N Develop - Jukebox"));
    expect(
      within(screen.getByRole("navigation", { name: /breadcrumb/i })).getByText(
        "Jukebox"
      )
    ).toHaveAttribute("aria-current", "page");
  });

  it("should hold the place of the sleeves while the categories load", async () => {
    vi.mocked(getCategories).mockReturnValue(new Promise(() => {}));
    setup();

    // La route se charge à la demande : son titre d'abord.
    await screen.findByRole("heading", { level: 1, name: "Jukebox" });
    expect(screen.getByText("Loading the jukebox…")).toBeInTheDocument();
  });

  it("should show a sleeve per root category", async () => {
    setup();

    const grid = await screen.findByRole("region", {
      name: "Explore by category",
    });
    expect(within(grid).getAllByRole("link")).toHaveLength(3);
    expect(
      within(grid).getByRole("link", { name: "Rock 6 songs 2 subcategories" })
    ).toHaveAttribute("href", `/jukebox?cat=${rock.id}`);
    expect(getCategory).not.toHaveBeenCalled();
    expect(getSongs).not.toHaveBeenCalled();
  });

  it("should show an error when the categories cannot load", async () => {
    vi.mocked(getCategories).mockRejectedValue(
      makeAxiosError(500, "Server Error", {})
    );
    setup();

    expect(
      await screen.findByText("Error loading jukebox categories.")
    ).toBeInTheDocument();
  });

  it("should open the category picked from its sleeve and keep it in the URL", async () => {
    const user = userEvent.setup();
    const { router } = setup();

    const grid = await screen.findByRole("region", {
      name: "Explore by category",
    });
    await user.click(within(grid).getByRole("link", { name: "Jazz 3 songs" }));

    expect(
      await screen.findByRole("heading", { level: 2, name: "Jazz" })
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole("list", { name: "Songs of Jazz" })).getAllByRole(
        "listitem"
      )
    ).toHaveLength(3);
    expect(router.state.location.search).toBe(`?cat=${category.id}`);
    expect(
      within(pills()).getByRole("link", { name: "Jazz 3 songs" })
    ).toHaveAttribute("aria-current", "page");
  });

  it("should show the subcategories of a category as sleeves", async () => {
    setup(`/jukebox?cat=${rock.id}`);

    const subcategories = await screen.findByRole("region", {
      name: "Subcategories",
    });
    expect(
      await within(subcategories).findByRole("link", {
        name: "Metal 5 songs 1 subcategory",
      })
    ).toHaveAttribute("href", `/jukebox?cat=${children[0].id}`);
    expect(getCategories).toHaveBeenCalledWith(
      { parent: rock.id, itemsPerPage: 100, order: { title: "asc" } },
      expect.any(AbortSignal)
    );
  });

  it("should go to the last page when the requested one is past the end", async () => {
    const { router } = setup(`/jukebox?cat=${category.id}&page=9`);
    await waitFor(() =>
      expect(router.state.location.search).toBe(`?cat=${category.id}&page=2`)
    );
  });

  it("should open the category and the page named in the URL", async () => {
    setup(`/jukebox?cat=${category.id}&page=2`);

    expect(
      await screen.findByRole("button", { name: `Play ${songs[0].title}` })
    ).toBeInTheDocument();
    expect(getSongs).toHaveBeenCalledWith(
      {
        category: category.id,
        page: 2,
        itemsPerPage: 30,
        order: { nbListen: "desc" },
      },
      expect.any(AbortSignal)
    );
  });

  it("should keep the page in the URL and drop it for another category", async () => {
    const user = userEvent.setup();
    const { router } = setup(`/jukebox?cat=${category.id}`);

    const pagers = await screen.findAllByRole("navigation", {
      name: /pagination/i,
    });
    await user.click(within(pagers[0]).getByRole("link", { name: "Page 2" }));
    await waitFor(() =>
      expect(router.state.location.search).toBe(`?cat=${category.id}&page=2`)
    );
    await waitFor(() => expect(lastSongPage()).toBe(2));

    await user.click(within(pills()).getByRole("link", { name: /^Rock/ }));
    await waitFor(() =>
      expect(router.state.location.search).toBe(`?cat=${rock.id}`)
    );
    expect(
      await screen.findByRole("heading", { level: 2, name: "Rock" })
    ).toBeInTheDocument();
    expect(lastSongPage()).toBe(1);
  });

  it("should show an error when the category cannot load", async () => {
    vi.mocked(getCategory).mockRejectedValue(
      makeAxiosError(404, "Not Found", {})
    );
    setup(`/jukebox?cat=${category.id}`);

    expect(
      await screen.findByText("Error loading Jukebox data")
    ).toBeInTheDocument();
  });

  describe("player", () => {
    // Le tirage truqué ne déborde pas sur les tests suivants.
    afterEach(() => vi.restoreAllMocks());

    const player = () => screen.getByRole("region", { name: "Player" });
    const audio = () => {
      const element = player().querySelector("audio");
      if (!element) throw new Error("No audio element.");
      return element;
    };

    it("should play the clicked song, count a listen and show it without reloading", async () => {
      const user = userEvent.setup();
      setup(`/jukebox?cat=${category.id}`);

      await user.click(
        await screen.findByRole("button", { name: `Play ${songs[2].title}` })
      );
      expect(player()).toHaveTextContent(songs[2].title);
      fireEvent.play(audio());

      await waitFor(() => expect(listenSong).toHaveBeenCalledWith(songs[2].id));
      expect(await screen.findByText("2 listens")).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: `Pause ${songs[2].title}` })
      ).toBeInTheDocument();
      expect(getSongs).toHaveBeenCalledTimes(1);
    });

    it("should play the list from its first song", async () => {
      const user = userEvent.setup();
      setup(`/jukebox?cat=${category.id}`);

      await user.click(await screen.findByRole("button", { name: "Play" }));

      expect(player()).toHaveTextContent(songs[0].title);
      expect(player()).toHaveTextContent("Jazz");
    });

    it("should start the list on a random song in shuffle mode", async () => {
      // 0.9 : le dernier des trois morceaux.
      vi.spyOn(Math, "random").mockReturnValue(0.9);
      const user = userEvent.setup();
      setup(`/jukebox?cat=${category.id}`);

      await user.click(await screen.findByRole("button", { name: "Shuffle" }));
      await user.click(screen.getByRole("button", { name: "Play" }));

      expect(player()).toHaveTextContent(songs[2].title);
      expect(
        within(player()).getByRole("button", { name: "Shuffle" })
      ).toHaveAttribute("aria-pressed", "true");
    });

    it("should keep playing in another category", async () => {
      const user = userEvent.setup();
      setup(`/jukebox?cat=${category.id}`);

      await user.click(
        await screen.findByRole("button", { name: `Play ${songs[1].title}` })
      );
      await user.click(within(pills()).getByRole("link", { name: "All" }));

      expect(
        await screen.findByRole("region", { name: "Explore by category" })
      ).toBeInTheDocument();
      expect(player()).toHaveTextContent(songs[1].title);
    });

    it("should keep playing on the other pages until it is closed", async () => {
      const user = userEvent.setup();
      const { router } = setup(`/jukebox?cat=${category.id}`);
      await user.click(
        await screen.findByRole("button", { name: `Play ${songs[1].title}` })
      );
      const audio = player().querySelector("audio");

      await act(() => router.navigate("/about"));

      expect(
        await screen.findByRole("heading", { level: 1, name: /about/i })
      ).toBeInTheDocument();
      expect(player()).toHaveTextContent(songs[1].title);
      // La même balise : la lecture n'a pas été coupée.
      expect(player().querySelector("audio")).toBe(audio);
      expect(HTMLMediaElement.prototype.pause).not.toHaveBeenCalled();

      await user.click(
        within(player()).getByRole("button", { name: "Close the player" })
      );

      expect(
        screen.queryByRole("region", { name: "Player" })
      ).not.toBeInTheDocument();
    });
  });
});
