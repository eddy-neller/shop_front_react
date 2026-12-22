import "@/lib/utils/tests/mocks/mockAuthHelper";
import "@/i18n";
import { Suspense } from "react";
import { render } from "@testing-library/react";
// RouterProvider de `react-router`, pas de `react-router/dom` : sous Vitest,
// le second charge un autre exemplaire du routeur que celui des pages.
import {
  createMemoryRouter,
  createRoutesFromElements,
  Outlet,
  RouterProvider,
} from "react-router";
import { HelmetProvider } from "react-helmet-async";
import { BreadcrumbProvider } from "@/contexts/BreadcrumbContext";
import { ConfirmProvider } from "@/contexts/ConfirmContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AppRoutes from "@/routes";
import { UserType, userMap } from "@/lib/utils/tests/userTypes";
// Le provider de CASL, pour fournir l'ability du type d'utilisateur choisi
// au lieu de celle de la session.
import { AbilityProvider } from "@casl/react";
import { defineAbilityFor } from "@/lib/utils/ability";
import { User } from "@/features/User/types/user";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      staleTime: 0,
    },
  },
});

// Unlock protected pages
vi.mock("@/features/Auth/components/RequireAuthOutlet", () => ({
  default: () => {
    return <Outlet />;
  },
}));

export const renderPage = (
  initialPath = "/",
  typeUser?: UserType,
  customUser?: User,
  initialState?: unknown
) => {
  const user = typeUser ? userMap[typeUser] : customUser;
  const ability = defineAbilityFor(user);

  const router = createMemoryRouter(createRoutesFromElements(AppRoutes), {
    initialEntries: [
      typeof initialState !== "undefined"
        ? { pathname: initialPath, state: initialState }
        : initialPath,
    ],
  });

  return {
    ...render(
      <QueryClientProvider client={queryClient}>
        <HelmetProvider>
          <BreadcrumbProvider>
            <AbilityProvider value={ability}>
              <ConfirmProvider>
                <Suspense fallback={null}>
                  <RouterProvider router={router} />
                </Suspense>
              </ConfirmProvider>
            </AbilityProvider>
          </BreadcrumbProvider>
        </HelmetProvider>
      </QueryClientProvider>
    ),
    queryClient,
    // Pour naviguer dans le test sans démonter la page (`router.navigate`).
    router,
  };
};
