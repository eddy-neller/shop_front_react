import type { ReactNode } from "react";

interface CategoryBrowserProps {
  // Menu des catégories, à gauche (au-dessus sur mobile).
  readonly menu: ReactNode;
  // La catégorie choisie, ou l'invitation à en choisir une.
  readonly children: ReactNode;
}

// Corps d'une page de module à catégories (Gallery, Jukebox) : le menu, puis
// le contenu de la catégorie choisie.
export default function CategoryBrowser({
  menu,
  children,
}: CategoryBrowserProps) {
  return (
    <div className="flex flex-col gap-6 md:flex-row">
      <aside className="w-full shrink-0 md:w-72">{menu}</aside>
      <section className="min-w-0 flex-1">{children}</section>
    </div>
  );
}
