import { createRoutesFromElements, type RouteObject } from "react-router";
import { vi } from "vitest";
import i18n from "@/i18n";
import AppRoutes from "@/routes";

const NAMESPACES = Object.keys(
  import.meta.glob("/src/**/locales/en/*.json")
).map((path) => path.replace(/^.*\/(.+)\.json$/, "$1"));

const flatten = (routes: RouteObject[]): RouteObject[] =>
  routes.flatMap((route) => [route, ...flatten(route.children ?? [])]);

describe("AppRoutes", () => {
  // Une page sans traductions déclarées marcherait, mais les attendrait après
  // son code.
  it("should load every page together with existing translations", async () => {
    const loadNamespaces = vi.spyOn(i18n, "loadNamespaces");
    const pages = flatten(createRoutesFromElements(AppRoutes)).flatMap(
      ({ lazy }) => (typeof lazy === "function" ? [lazy] : [])
    );
    expect(pages.length).toBeGreaterThan(0);

    await Promise.all(pages.map((load) => load()));

    const declared = loadNamespaces.mock.calls.map(([namespaces]) =>
      [namespaces].flat()
    );
    expect(declared).toHaveLength(pages.length);
    expect(declared).not.toContainEqual([]);
    expect(NAMESPACES).toEqual(expect.arrayContaining(declared.flat()));
  });
});
