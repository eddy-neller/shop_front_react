import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import rawImages from "@/features/Gallery/__tests__/fixtures/images.json";
import type { GalleryImage } from "@/features/Gallery/types/gallery";
import GalleryImages from "@/features/Gallery/components/GalleryImages";

const images = rawImages as GalleryImage[];

describe("GalleryImages", () => {
  const onPageChange = vi.fn();
  const onViewImage = vi.fn();
  const setup = ({
    items = images,
    page = 1,
    totalPages = 1,
  }: {
    items?: GalleryImage[];
    page?: number;
    totalPages?: number;
  } = {}) =>
    renderComponentQuery(
      <GalleryImages
        images={items}
        title="Animaux"
        page={page}
        totalPages={totalPages}
        onPageChange={onPageChange}
        onViewImage={onViewImage}
      />
    );

  it("should list the images, without pagination on a single page", () => {
    setup();

    const region = screen.getByRole("region", { name: "Gallery images" });
    expect(within(region).getAllByRole("listitem")).toHaveLength(3);
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });

  it("should say when the category has no image", () => {
    setup({ items: [] });

    expect(screen.getByText("No images in this category.")).toBeInTheDocument();
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
  });

  it("should number the images across the pages", () => {
    setup({ page: 2, totalPages: 2 });

    expect(
      screen.getByRole("img", { name: "Animaux, image 31" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "Animaux, image 33" })
    ).toBeInTheDocument();
  });

  it("should paginate above and below the images", async () => {
    const user = userEvent.setup();
    setup({ page: 1, totalPages: 2 });

    const pagers = screen.getAllByRole("navigation");
    expect(pagers).toHaveLength(2);
    await user.click(within(pagers[1]).getByRole("link", { name: "Page 2" }));

    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it("should report the image opened", async () => {
    const user = userEvent.setup();
    setup();

    await user.click(
      screen.getByRole("link", {
        name: "Open Animaux, image 2 in full size (new tab)",
      })
    );

    expect(onViewImage).toHaveBeenCalledWith(images[1].id);
  });
});
