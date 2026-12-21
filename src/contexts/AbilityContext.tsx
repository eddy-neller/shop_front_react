import { AppAbility, defineAbilityFor } from "@/lib/utils/ability";
import { ReactNode, useMemo } from "react";
import {
  AbilityProvider as CaslAbilityProvider,
  Can as CaslCan,
  type CanProps,
  useAbility as useCaslAbility,
} from "@casl/react";
import { useAuthUser } from "@/features/Auth/hooks/useAuthSession";

// Le <Can> de CASL, typé sur les actions et sujets de l'app.
export const Can: (props: CanProps<AppAbility>) => ReactNode = CaslCan;

/**
 * L'ability de la session courante. Pour du rendu conditionnel, préférer
 * <Can /> ; réserver ce hook à un test ponctuel (ability.can(...)).
 */
export const useAbility = (): AppAbility => useCaslAbility<AppAbility>();

interface AbilityProviderProps {
  children: ReactNode;
}

export const AbilityProvider = ({ children }: AbilityProviderProps) => {
  // Une ability par session : se connecter, se déconnecter ou changer de
  // compte (ici ou dans un autre onglet) la reconstruit.
  const authUser = useAuthUser();
  const ability = useMemo(() => defineAbilityFor(authUser), [authUser]);

  return <CaslAbilityProvider value={ability}>{children}</CaslAbilityProvider>;
};
