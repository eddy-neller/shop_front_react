import { account } from "../support/env";
import {
  AppHeader,
  expect,
  storedAuthKeys,
  submitLoginForm,
  test,
} from "../support/fixtures";

test.describe("account switch", () => {
  test("should show the new account's data and rights only", async ({
    page,
    header,
  }) => {
    const member = account("member");
    const moderator = account("moderator");
    const moderatorSection = page.getByRole("heading", { name: "Moderator" });

    await page.goto("/login");
    await submitLoginForm(page, "member");
    await expect(page).toHaveURL("/user");
    await expect(moderatorSection).toBeHidden();
    await page.goto("/user/profile");
    await expect(page.getByText(member.email)).toBeVisible();

    await header.logout();
    await expect(page).toHaveURL("/login");
    await submitLoginForm(page, "moderator");
    await expect(page).toHaveURL("/user");
    // Sans rechargement : les droits suivent la session.
    await expect(moderatorSection).toBeVisible();

    await header.userMenu.click();
    await page
      .getByRole("menu", { name: "User menu" })
      .getByRole("link", { name: "Profile", exact: true })
      .click();
    await expect(page.getByText(moderator.email)).toBeVisible();
    await expect(page.getByText(member.email)).toHaveCount(0);
  });
});

test.describe("several tabs", () => {
  test("should follow a logout made in another tab", async ({
    openContext,
  }) => {
    // Deux onglets d'un même navigateur : un contexte, deux pages.
    const context = await openContext("member");
    const first = await context.newPage();
    const second = await context.newPage();
    const third = await context.newPage();
    await first.goto("/user");
    await second.goto("/user/profile");
    await third.goto("/about");
    await expect(new AppHeader(third).userMenu).toBeVisible();
    // API coupée pour cet onglet : sinon une requête partie sans jeton (401)
    // le déconnecterait aussi, et le test ne prouverait plus la synchro par
    // l'événement `storage`.
    await third.route("**/api/**", (route) => route.abort());

    await new AppHeader(first).logout();

    await expect(second).toHaveURL("/login");
    await expect(new AppHeader(second).guestMenu).toBeVisible();
    expect(await storedAuthKeys(second)).toEqual([]);
    await expect(new AppHeader(third).guestMenu).toBeVisible();
  });

  test("should follow a sign-in made in another tab", async ({
    openContext,
  }) => {
    const context = await openContext();
    const first = await context.newPage();
    const second = await context.newPage();
    await first.goto("/login");
    await second.goto("/login");

    await submitLoginForm(first, "member");

    await expect(first).toHaveURL("/user");
    await expect(second).toHaveURL("/user");
  });

  test("should keep separate browsers apart", async ({ openContext }) => {
    // Deux contextes = deux navigateurs : l'un ne voit pas l'autre.
    const member = await (await openContext("member")).newPage();
    const guest = await (await openContext()).newPage();
    await member.goto("/user");
    await guest.goto("/user");

    await expect(member).toHaveURL("/user");
    await expect(guest).toHaveURL("/login");
  });
});
