import "@/lib/utils/tests/mocks/mockAuthHelper";
import "@/i18n";
import { render } from "@testing-library/react";
import { AbilityContext } from "@/contexts/AbilityContext";
import { defineAbilityFor } from "@/lib/utils/ability";
import { UserType, userMap } from "@/lib/utils/tests/userTypes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { User } from "@/features/User/types/user";

const createTestQueryClient = () => {
  return new QueryClient({
    defaultOptions: {
      mutations: { retry: false },
      queries: {
        retry: false,
        staleTime: 0,
        gcTime: 0,
      },
    },
  });
};

// Providers passés en `wrapper`, pas autour de `ui` : `rerender(<X />)` les
// réutilise. Sinon il les retirerait de l'arbre et remonterait X à neuf, en
// perdant son état.
export const renderComponentQuery = (children: React.ReactNode) => {
  const queryClient = createTestQueryClient();

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  return { ...render(children, { wrapper }), queryClient };
};

export const renderComponentAbility = (
  children: React.ReactNode,
  typeUser?: UserType,
  customUser?: User
) => {
  const queryClient = createTestQueryClient();

  const user = typeUser ? userMap[typeUser] : customUser;
  const ability = defineAbilityFor(user);

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <AbilityContext.Provider value={ability}>
        {children}
      </AbilityContext.Provider>
    </QueryClientProvider>
  );

  return { ...render(children, { wrapper }), queryClient };
};
