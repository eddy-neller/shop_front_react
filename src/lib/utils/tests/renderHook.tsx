import "@/lib/utils/tests/mocks/mockAuthHelper";
import "@/i18n";
import { renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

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

export interface RenderHookTestOptions<TResult> {
  // Nommée `use…` : react-hooks/rules-of-hooks accepte ainsi l'appel du hook
  // testé dans la fonction passée (`useHook: () => useMe()`).
  useHook: () => TResult;
  queryClient?: QueryClient | undefined;
}

// Générique : `result.current` garde le type de retour réel du hook testé
export const renderHookTest = <TResult,>({
  useHook,
  queryClient,
}: RenderHookTestOptions<TResult>) => {
  const client = queryClient || createTestQueryClient();

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );

  return { ...renderHook(useHook, { wrapper }), queryClient: client };
};
