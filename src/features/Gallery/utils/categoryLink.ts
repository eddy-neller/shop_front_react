// Lien vers une catégorie de la galerie : elle vit dans l'URL (`?cat=<id>`) et
// s'ouvre sur sa première page.
export const categoryLink = (id: string) =>
  `?${new URLSearchParams({ cat: id }).toString()}`;
