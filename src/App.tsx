import { createBrowserRouter, createRoutesFromElements } from "react-router";
import { RouterProvider } from "react-router/dom";
import AppRoutes from "@/routes";
import { AbilityProvider } from "@/contexts/AbilityContext";
import { HelmetProvider } from "react-helmet-async";
import { BreadcrumbProvider } from "@/contexts/BreadcrumbContext";
import { ConfirmProvider } from "@/contexts/ConfirmContext";
import { clearExpiredSession } from "@/lib/auth/authSession";

// Créé une seule fois, hors du rendu : le recréer remonterait toute
// l'application.
const router = createBrowserRouter(createRoutesFromElements(AppRoutes));

// Comme react-auth-kit au chargement : un jeton déjà expiré est oublié sans
// message.
clearExpiredSession();

function App() {
  return (
    <HelmetProvider>
      <BreadcrumbProvider>
        <AbilityProvider>
          <ConfirmProvider>
            <RouterProvider router={router} />
          </ConfirmProvider>
        </AbilityProvider>
      </BreadcrumbProvider>
    </HelmetProvider>
  );
}

export default App;
