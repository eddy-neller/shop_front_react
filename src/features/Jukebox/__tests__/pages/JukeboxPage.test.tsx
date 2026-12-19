import "@/lib/utils/tests/mocks/mockAuthHelper";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderPage } from "@/lib/utils/tests/renderPage";
import { makeAxiosError } from "@/lib/utils/tests/axiosHelper";
import rawCategories from "@/features/Jukebox/__tests__/fixtures/categories.json";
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
  getCategoryChildren: vi.fn(),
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
const category = rawCategory as JukeboxCategory;
const songs = rawSongs as JukeboxSong[];
const rockId = categories[2].id;

describe("JukeboxPage", () => {
  const setup = (path = "/jukebox") => renderPage(path);

  const selectButton = async (id: string) =>
    screen.findByRole("button", { name: `Select category ${id}` });

  const lastSongPage = () => vi.mocked(getSongs).mock.lastCall?.[0].page;

  beforeEach(() => {
    vi.mocked(getCategories).mockResolvedValue(categories);
    vi.mocked(getCategory).mockImplementation((id) =>
      Promise.resolve(
        id === rockId
          ? { ...category, id: rockId, title: "Rock", description: undefined }
          : category
      )
    );
    vi.mocked(getSongs).mockResolvedValue({
      items: songs,
      totalItems: 33,
      totalPages: 2,
    });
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

  it("should invite the visitor to pick a category from the menu", async () => {
    setup();

    expect(
      await screen.findByText("Please select a category to listen to songs.")
    ).toBeInTheDocument();
    expect(await selectButton(category.id)).toBeInTheDocument();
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

  it("should open the category picked in the menu and keep it in the URL", async () => {
    const user = userEvent.setup();
    const { router } = setup();

    await user.click(await selectButton(category.id));

    expect(
      await screen.findByRole("heading", { level: 2, name: ".: Jazz" })
    ).toBeInTheDocument();
    expect(
      within(
        screen.getByRole("region", { name: "Jukebox songs" })
      ).getAllByRole("heading", { level: 3 })
    ).toHaveLength(3);
    expect(router.state.location.search).toBe(`?cat=${category.id}`);
  });

  it("should open the category and the page named in the URL", async () => {
    setup(`/jukebox?cat=${category.id}&page=2`);

    expect(await screen.findByTitle(songs[0].title)).toBeInTheDocument();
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

    await user.click(await selectButton(rockId));
    await waitFor(() =>
      expect(router.state.location.search).toBe(`?cat=${rockId}`)
    );
    expect(
      await screen.findByRole("heading", { level: 2, name: ".: Rock" })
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

  it("should count a listen and show it without reloading the songs", async () => {
    vi.mocked(listenSong).mockResolvedValueOnce(undefined);
    setup(`/jukebox?cat=${category.id}`);

    fireEvent.play(await screen.findByTitle(songs[2].title));

    await waitFor(() => expect(listenSong).toHaveBeenCalledWith(songs[2].id));
    expect(await screen.findByText("2 listens")).toBeInTheDocument();
    expect(getSongs).toHaveBeenCalledTimes(1);
  });
});
