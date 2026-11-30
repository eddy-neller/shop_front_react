/**
 * Retour partiel d'un hook mocké (`useQuery`, `useMutation`…) : le composant
 * testé ne lit que quelques champs d'un type bien plus large.
 *
 * Contrairement à `{ … } as unknown as T`, les champs fournis restent vérifiés :
 * un nom mal orthographié ou une valeur du mauvais type ne compile pas.
 */

// `[T] extends […]` et `P in K & keyof T` : on ne distribue pas sur les unions.
// Un `UseQueryResult` est une union d'états (pending, success…) ; un mock qui
// combine `data` et `isLoading` librement doit être comparé à leur fusion.
type DeepPartial<T> = [T] extends [(...args: never[]) => unknown]
  ? T
  : [T] extends [object]
    ? PartialFields<T>
    : T;

type PartialFields<T, K extends PropertyKey = keyof T> = {
  [P in K & keyof T]?: DeepPartial<T[P]>;
};

export const partialMock = <T>(value: DeepPartial<T>): T =>
  // Seul cast assumé : les champs absents ne sont pas lus par le composant testé
  value as unknown as T;
