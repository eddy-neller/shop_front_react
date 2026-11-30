/**
 * Type guards partagés pour lire une valeur `unknown` (corps d'API, état du
 * routeur, `detail` d'un événement) sans cast.
 */

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/** Champ `key` de `value`, uniquement s'il s'agit bien d'une chaîne. */
export const readStringField = (
  value: unknown,
  key: string
): string | undefined => {
  if (!isRecord(value)) return undefined;

  const field = value[key];
  return typeof field === "string" ? field : undefined;
};
