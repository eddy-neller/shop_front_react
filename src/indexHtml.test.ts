import indexHtml from "../index.html?raw";

describe("index.html", () => {
  // Servi pour toutes les adresses : sur `/forum/topic/1`, un chemin relatif
  // viserait `/forum/topic/`. Le serveur de dev corrige ces chemins, le build
  // non : l'erreur ne se verrait qu'en production.
  it("should point to its files from the root of the site", () => {
    const page = new DOMParser().parseFromString(indexHtml, "text/html");
    const paths = [...page.querySelectorAll("[href], [src]")].map(
      (element) => element.getAttribute("href") ?? element.getAttribute("src")
    );

    expect(paths).toHaveLength(3);
    for (const path of paths) expect(path).toMatch(/^\//);
  });
});
