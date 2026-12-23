import type { ComponentType } from "react";
import i18n from "@/i18n";

// Charge une page à sa première visite, dans son propre fichier JS, en même
// temps que ses traductions. Sans la liste `namespaces`, celles-ci ne seraient
// demandées qu'une fois le code reçu et rendu : une seconde attente, à la suite
// de la première. Un oubli ne casse donc rien, il ralentit.
export const page =
  (load: () => Promise<{ default: ComponentType }>, ...namespaces: string[]) =>
  async () => {
    const [module] = await Promise.all([
      load(),
      i18n.loadNamespaces(namespaces),
    ]);

    return { Component: module.default };
  };
