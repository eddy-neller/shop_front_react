import { render, screen } from "@testing-library/react";
import LoadingButton from "@/components/LoadingButton";

describe("LoadingButton", () => {
  const setup = (isBusy: boolean, busyLabel?: string) =>
    render(
      <LoadingButton isBusy={isBusy} label="Save" busyLabel={busyLabel} />
    );

  it("should show its label when idle", () => {
    setup(false, "Saving…");

    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toBeEnabled();
    expect(button).not.toHaveAttribute("aria-busy");
  });

  // Nom exact : l'icône de chargement n'y ajoute pas son « Loading » anglais.
  it("should be named by its busy label alone while busy", () => {
    setup(true, "Saving…");

    const button = screen.getByRole("button", { name: "Saving…" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
  });

  it("should keep its label while busy without a busy label", () => {
    setup(true);

    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
  });
});
