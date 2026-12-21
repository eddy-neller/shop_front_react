import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderComponentQuery } from "@/lib/utils/tests/renderComponent";
import rawImages from "@/features/Gallery/__tests__/fixtures/images.json";
import type { GalleryImage } from "@/features/Gallery/types/gallery";
import { formatFileSize } from "@/lib/utils/helper";
import ImageCard from "@/features/Gallery/components/ImageCard";

const images = rawImages as GalleryImage[];

describe("ImageCard", () => {
  const onView = vi.fn();
  const setup = (image: GalleryImage = images[0], featured = false) =>
    renderComponentQuery(
      <ImageCard
        image={image}
        title="Animaux"
        number={4}
        featured={featured}
        onView={onView}
      />
    );

  it("should link to the full-size image in a new tab", () => {
    setup();

    const link = screen.getByRole("link", {
      name: "Open Animaux, image 4 in full size (new tab)",
    });
    expect(link).toHaveAttribute("href", images[0].imageUrl);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(
      screen.getByRole("img", { name: "Animaux, image 4" })
    ).toHaveAttribute("src", images[0].imageUrl);
  });

  it("should show the size, the weight and the views", () => {
    setup();

    expect(
      screen.getByText(`1024 × 768 (${formatFileSize(images[0].weight)})`)
    ).toBeInTheDocument();
    expect(screen.getByText("2661 views")).toBeInTheDocument();
  });

  it("should keep the size and the views out of the link name", () => {
    setup();

    const figure = screen.getByRole("figure");
    expect(figure).toHaveTextContent("2661 views");
    expect(
      screen.getByRole("link", {
        name: "Open Animaux, image 4 in full size (new tab)",
      })
    ).not.toHaveTextContent("2661 views");
  });

  it("should flag the featured image as the most viewed", () => {
    setup(images[0], true);

    expect(screen.getByText("Most viewed")).toBeInTheDocument();
  });

  it("should not flag a regular image", () => {
    setup();

    expect(screen.queryByText("Most viewed")).not.toBeInTheDocument();
  });

  it("should count a view when the image is opened", async () => {
    const user = userEvent.setup();
    setup(images[2]);

    expect(screen.getByText("1 view")).toBeInTheDocument();
    await user.click(screen.getByRole("link"));

    expect(onView).toHaveBeenCalledWith(images[2].id);
  });
});
