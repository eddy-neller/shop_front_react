import { render, screen } from "@testing-library/react";
import i18n from "@/i18n";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

describe("dialog close button", () => {
  it("should label the dialog close button in the current language", async () => {
    await i18n.changeLanguage("fr");
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Aperçu</DialogTitle>
          <DialogDescription>Le message tel qu'il paraîtra.</DialogDescription>
        </DialogContent>
      </Dialog>
    );

    expect(
      await screen.findByRole("button", { name: "Fermer" })
    ).toBeInTheDocument();
  });

  it("should label the sheet close button in the current language", async () => {
    await i18n.changeLanguage("fr");
    render(
      <Sheet open>
        <SheetContent aria-describedby={undefined}>
          <SheetTitle>Menu</SheetTitle>
        </SheetContent>
      </Sheet>
    );

    expect(
      await screen.findByRole("button", { name: "Fermer" })
    ).toBeInTheDocument();
  });
});
