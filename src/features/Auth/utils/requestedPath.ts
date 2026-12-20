import { readStringField } from "@/lib/utils/typeGuards";

// Page demandée avant la connexion (`state.from`), si c'est un chemin interne.
// `//hote` et `/\hote` commencent par « / » mais mènent à un autre site.
// Lue par useLogin et GuestOnlyOutlet : la session ouverte, les deux
// redirigent au même endroit, quel que soit celui qui passe en premier.
export const readRequestedPath = (state: unknown): string | null => {
  const from = readStringField(state, "from");
  return from && /^\/(?![/\\])/.test(from) ? from : null;
};
