/**
 * Type guards pour le corps d'une réponse d'erreur de l'API.
 * Le corps arrive en `unknown` : rien n'est lu sans vérification préalable.
 */

export interface Violation {
  propertyPath: string;
  message: string;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isViolation = (value: unknown): value is Violation =>
  isRecord(value) &&
  typeof value.propertyPath === "string" &&
  typeof value.message === "string";

/** `message` du corps d'erreur, s'il s'agit bien d'une chaîne. */
export const getErrorMessage = (data: unknown): string | undefined =>
  isRecord(data) && typeof data.message === "string" ? data.message : undefined;

/** Violations d'une 422, uniquement si chaque entrée a la forme attendue. */
export const getViolations = (data: unknown): Violation[] | undefined => {
  if (!isRecord(data)) return undefined;

  const violations: unknown = data.violations;
  if (!Array.isArray(violations)) return undefined;

  const entries: unknown[] = violations;
  return entries.every(isViolation) ? entries : undefined;
};
