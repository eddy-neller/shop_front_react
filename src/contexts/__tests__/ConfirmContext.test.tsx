import { render, renderHook, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import i18n from "@/i18n";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ConfirmProvider,
  useConfirm,
  type ConfirmOptions,
} from "@/contexts/ConfirmContext";

interface AskProps {
  readonly options: ConfirmOptions;
  readonly onAnswer: (confirmed: boolean) => void;
}

// Pose la question au clic et rend la réponse.
const Ask = ({ options, onAnswer }: AskProps) => {
  const confirm = useConfirm();
  return (
    <button
      type="button"
      onClick={() => {
        void confirm(options).then(onAnswer);
      }}
    >
      Ask
    </button>
  );
};

describe("ConfirmContext", () => {
  const setup = (options: ConfirmOptions = { title: "Delete it?" }) => {
    const onAnswer = vi.fn();
    render(
      <ConfirmProvider>
        <Ask options={options} onAnswer={onAnswer} />
      </ConfirmProvider>
    );
    return { onAnswer };
  };

  it("should ask the question in an alert dialog", async () => {
    const user = userEvent.setup();
    setup({ title: "Delete it?", description: "It cannot be undone." });
    await user.click(screen.getByRole("button", { name: "Ask" }));

    const dialog = await screen.findByRole("alertdialog", {
      name: "Delete it?",
    });
    expect(dialog).toHaveAccessibleDescription("It cannot be undone.");
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Confirm" })).toBeInTheDocument();
  });

  it("should resolve to true when the user confirms", async () => {
    const user = userEvent.setup();
    const { onAnswer } = setup();
    await user.click(screen.getByRole("button", { name: "Ask" }));
    await user.click(await screen.findByRole("button", { name: "Confirm" }));

    await waitFor(() => expect(onAnswer).toHaveBeenCalledWith(true));
    expect(onAnswer).toHaveBeenCalledTimes(1);
    await waitFor(() =>
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument()
    );
  });

  it("should resolve to false when the user cancels", async () => {
    const user = userEvent.setup();
    const { onAnswer } = setup();
    await user.click(screen.getByRole("button", { name: "Ask" }));
    await user.click(await screen.findByRole("button", { name: "Cancel" }));

    await waitFor(() => expect(onAnswer).toHaveBeenCalledWith(false));
  });

  it("should resolve to false when the user presses Escape", async () => {
    const user = userEvent.setup();
    const { onAnswer } = setup();
    await user.click(screen.getByRole("button", { name: "Ask" }));
    await screen.findByRole("alertdialog");
    await user.keyboard("{Escape}");

    await waitFor(() => expect(onAnswer).toHaveBeenCalledWith(false));
  });

  it("should label the confirm button with the given action", async () => {
    const user = userEvent.setup();
    setup({ title: "Delete it?", confirmLabel: "Delete", destructive: true });
    await user.click(screen.getByRole("button", { name: "Ask" }));

    expect(await screen.findByRole("button", { name: "Delete" })).toHaveClass(
      "bg-destructive"
    );
  });

  it("should translate the default buttons", async () => {
    const user = userEvent.setup();
    await i18n.changeLanguage("fr");
    setup();
    await user.click(screen.getByRole("button", { name: "Ask" }));

    expect(
      await screen.findByRole("button", { name: "Annuler" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Confirmer" })
    ).toBeInTheDocument();
  });

  it("should refuse a question left open when another one is asked", async () => {
    const first = vi.fn();
    const second = vi.fn();
    const Both = () => {
      const confirm = useConfirm();
      return (
        <button
          type="button"
          onClick={() => {
            void confirm({ title: "First?" }).then(first);
            void confirm({ title: "Second?" }).then(second);
          }}
        >
          Ask
        </button>
      );
    };
    const user = userEvent.setup();
    render(
      <ConfirmProvider>
        <Both />
      </ConfirmProvider>
    );
    await user.click(screen.getByRole("button", { name: "Ask" }));

    await screen.findByRole("alertdialog", { name: "Second?" });
    await waitFor(() => expect(first).toHaveBeenCalledWith(false));
    await user.click(screen.getByRole("button", { name: "Confirm" }));
    await waitFor(() => expect(second).toHaveBeenCalledWith(true));
  });

  it("should give the focus back to the button that asked", async () => {
    const user = userEvent.setup();
    setup();
    const ask = screen.getByRole("button", { name: "Ask" });
    await user.click(ask);
    await user.click(await screen.findByRole("button", { name: "Cancel" }));

    await waitFor(() => expect(ask).toHaveFocus());
  });

  it("should give the focus back to the menu button when a menu item asked", async () => {
    const Menu = () => {
      const confirm = useConfirm();
      return (
        <DropdownMenu>
          <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem
              onSelect={() => {
                void confirm({ title: "Archive them?" });
              }}
            >
              Archive
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    };
    const user = userEvent.setup();
    render(
      <ConfirmProvider>
        <Menu />
      </ConfirmProvider>
    );
    await user.click(screen.getByRole("button", { name: "Actions" }));
    await user.click(await screen.findByRole("menuitem", { name: "Archive" }));
    await user.click(await screen.findByRole("button", { name: "Cancel" }));

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Actions" })).toHaveFocus()
    );
  });

  it("should throw when used outside a ConfirmProvider", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => renderHook(() => useConfirm())).toThrow(
      "useConfirm must be used within a ConfirmProvider"
    );
  });
});
