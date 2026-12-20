import { AppAbility, defineAbilityFor } from "@/lib/utils/ability";
import { ReactNode, createContext, useContext, useMemo } from "react";
import { createContextualCan } from "@casl/react";
import { useAuthUser } from "@/features/Auth/hooks/useAuthSession";

export const AbilityContext = createContext<AppAbility>(defineAbilityFor(null));
AbilityContext.displayName = "AbilityContext";

export const Can = createContextualCan(AbilityContext.Consumer);

/**
 * L'ability de la session courante. Pour du rendu conditionnel, préférer
 * <Can /> ; réserver ce hook à un test ponctuel (ability.can(...)).
 */
export const useAbility = () => useContext(AbilityContext);

interface AbilityProviderProps {
  children: ReactNode;
}

export const AbilityProvider = ({ children }: AbilityProviderProps) => {
  // Une ability par session : se connecter, se déconnecter ou changer de
  // compte (ici ou dans un autre onglet) la reconstruit.
  const authUser = useAuthUser();
  const ability = useMemo(() => defineAbilityFor(authUser), [authUser]);

  return (
    <AbilityContext.Provider value={ability}>
      {children}
    </AbilityContext.Provider>
  );
};
