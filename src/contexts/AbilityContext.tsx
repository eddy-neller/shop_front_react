import { AppAbility, defineAbilityFor } from "@/lib/utils/ability";
import { ReactNode, createContext, useContext, useMemo } from "react";
import { createContextualCan } from "@casl/react";
import useAuthUser from "react-auth-kit/hooks/useAuthUser";
import { AuthUser } from "@/features/User/types/user";

export const AbilityContext = createContext<AppAbility>(defineAbilityFor(null));
AbilityContext.displayName = "AbilityContext";

export const Can = createContextualCan(AbilityContext.Consumer);

/**
 * Ne renvoie que l'instance d'ability, dont l'identité ne change jamais.
 * Pour du rendu conditionnel, utiliser <Can /> : lui seul s'abonne aux
 * mises à jour de règles émises par ability.update().
 */
export const useAbility = () => useContext(AbilityContext);

interface AbilityProviderProps {
  children: ReactNode;
}

export const AbilityProvider = ({ children }: AbilityProviderProps) => {
  const authUser = useAuthUser<AuthUser | null>();
  const ability = useMemo(() => defineAbilityFor(authUser), [authUser]);

  return (
    <AbilityContext.Provider value={ability}>
      {children}
    </AbilityContext.Provider>
  );
};
