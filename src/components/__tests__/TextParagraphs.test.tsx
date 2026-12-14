import { render } from "@testing-library/react";
import TextParagraphs from "@/components/TextParagraphs";

describe("TextParagraphs", () => {
  const setup = (text: string) => render(<TextParagraphs text={text} />);

  it("should render one paragraph per block separated by line breaks", () => {
    const { container } = setup("First block.\n\nSecond block.\nThird block.");

    expect(
      Array.from(container.querySelectorAll("p")).map((p) => p.textContent)
    ).toEqual(["First block.", "Second block.", "Third block."]);
  });

  it("should skip blank lines", () => {
    const { container } = setup("\n  \nOnly block.\n\n");

    expect(container.querySelectorAll("p")).toHaveLength(1);
  });

  it("should render nothing for an empty text", () => {
    const { container } = setup("");

    expect(container).toBeEmptyDOMElement();
  });
});
