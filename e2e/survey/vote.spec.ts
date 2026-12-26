import type { Page } from "@playwright/test";
import { expect, test } from "../support/fixtures";

const voteForm = (page: Page) => page.getByRole("form", { name: "Vote form" });
const results = (page: Page) =>
  page.getByRole("region", { name: "Vote Results Pie Chart" });

test.describe("survey vote in several tabs", () => {
  test("should follow a vote made in another tab", async ({ context }) => {
    // Vote accepté sans atteindre l'API : une exécution n'ajoute pas de vote
    // en base et n'use pas la limite par adresse IP de la passerelle.
    let votes = 0;
    await context.route(
      "**/api/community/survey/answers/*/increment",
      async (route) => {
        votes += 1;
        await route.fulfill({ status: 204 });
      }
    );
    const response = await context.request.get(
      "/api/community/survey/questions?published=true"
    );
    const questions = (await response.json()) as { id: string }[];
    expect(
      questions.length,
      "il faut deux sondages publiés en base"
    ).toBeGreaterThan(1);
    const [voted, other] = questions;

    // Trois onglets d'un même navigateur, dont un sur un autre sondage.
    const first = await context.newPage();
    const second = await context.newPage();
    const third = await context.newPage();
    await first.goto(`/survey?question=${voted.id}`);
    await second.goto(`/survey?question=${voted.id}`);
    await third.goto(`/survey?question=${other.id}`);
    await expect(voteForm(second)).toBeVisible();
    await expect(voteForm(third)).toBeVisible();

    await voteForm(first).getByRole("radio").first().click();
    await voteForm(first).getByRole("button", { name: "Vote" }).click();
    await expect(results(first)).toBeVisible();

    // Sans rechargement ni action dans l'onglet.
    await expect(results(second)).toBeVisible();
    await expect(voteForm(second)).toBeHidden();
    await expect(voteForm(third)).toBeVisible();
    expect(votes).toBe(1);
  });
});
