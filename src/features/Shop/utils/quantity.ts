// Bornes de quantité d'une ligne de panier, partagées par le sélecteur et
// ses tests. Hors du fichier du composant : Fast Refresh ne met à jour à
// chaud qu'un module qui n'exporte que des composants.
export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 99;

export const clampQuantity = (
  value: number,
  min: number = MIN_QUANTITY,
  max: number = MAX_QUANTITY
) => Math.min(max, Math.max(min, value));
