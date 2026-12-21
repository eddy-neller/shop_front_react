import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@/i18n";
import ModerationActions from "@/components/ModerationActions";

describe("ModerationActions", () => {
  const ids = ["a", "b", "c"];
  const actions = [
    { key: "close", label: "Close", icon: null },
    { key: "open", label: "Open", icon: null },
  ] as const;

  const setup = (selectedIds: string[] = []) => {
    const onSelectedIdsChange = vi.fn();
    const onAction = vi.fn();
    render(
      <ModerationActions
        ids={ids}
        selectedIds={selectedIds}
        onSelectedIdsChange={onSelectedIdsChange}
        actions={actions}
        onAction={onAction}
      />
    );
    return { onSelectedIdsChange, onAction };
  };

  it("should select every item", async () => {
    const user = userEvent.setup();
    const { onSelectedIdsChange } = setup();
    await user.click(await screen.findByRole("button", { name: "Select all" }));
    expect(onSelectedIdsChange).toHaveBeenCalledWith(["a", "b", "c"]);
  });

  it("should clear the selection", async () => {
    const user = userEvent.setup();
    const { onSelectedIdsChange } = setup(["a"]);
    await user.click(
      await screen.findByRole("button", { name: "Unselect all" })
    );
    expect(onSelectedIdsChange).toHaveBeenCalledWith([]);
  });

  it("should invert the selection", async () => {
    const user = userEvent.setup();
    const { onSelectedIdsChange } = setup(["a"]);
    await user.click(await screen.findByRole("button", { name: "Invert" }));
    expect(onSelectedIdsChange).toHaveBeenCalledWith(["b", "c"]);
  });

  it("should disable the actions without a selection", async () => {
    setup();
    expect(
      await screen.findByRole("button", { name: "Actions" })
    ).toBeDisabled();
  });

  it("should apply an action to the selection", async () => {
    const user = userEvent.setup();
    const { onAction } = setup(["b"]);
    await user.click(await screen.findByRole("button", { name: "Actions" }));
    await user.click(await screen.findByRole("menuitem", { name: "Close" }));
    expect(onAction).toHaveBeenCalledWith("close");
  });
});
