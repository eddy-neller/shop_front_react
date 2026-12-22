import type { CSSProperties } from "react";

// Teinte (0-359) tirée d'un identifiant : une catégorie garde sa couleur
// d'une visite à l'autre.
export const coverHue = (seed: string): number => {
  let hash = 0;

  for (const char of seed) {
    hash = (hash * 31 + (char.codePointAt(0) ?? 0)) % 360;
  }

  return hash;
};

// Pochette d'une catégorie : l'API ne donne pas d'image aux morceaux, chaque
// catégorie reçoit un dégradé à sa couleur.
export const coverStyle = (seed: string): CSSProperties => {
  const hue = coverHue(seed);

  return {
    backgroundImage: `linear-gradient(135deg, hsl(${hue} 80% 62%), hsl(${(hue + 55) % 360} 72% 34%))`,
  };
};
