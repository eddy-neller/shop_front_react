import { screen, within } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";

export const expectSpinnerWhileLoading = () => {
  const spinner = screen.getByRole("status");
  expect(spinner).toBeInTheDocument();
};

// Répond à la boîte de `useConfirm` : attend la question `title`, puis clique
// le bouton `button` (« Cancel » pour refuser).
export const answerConfirm = async (
  user: Pick<UserEvent, "click">,
  title: string | RegExp,
  button: string | RegExp
) => {
  const dialog = await screen.findByRole("alertdialog", { name: title });
  await user.click(within(dialog).getByRole("button", { name: button }));
};
