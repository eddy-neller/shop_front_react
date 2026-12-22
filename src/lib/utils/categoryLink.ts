// Lien vers une catégorie d'un module (Gallery, Jukebox) : elle vit dans l'URL
// (`?cat=<id>`) et s'ouvre sur sa première page.
export const categoryLink = (id: string) =>
  `?${new URLSearchParams({ cat: id }).toString()}`;
