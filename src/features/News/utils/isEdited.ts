// Vrai quand le texte a été retouché après sa publication.
export const isEdited = (createdAt: string, updatedAt: string): boolean =>
  Date.parse(updatedAt) > Date.parse(createdAt);
