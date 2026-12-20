import { createBrowserRouter, createRoutesFromElements } from "react-router";
import { RouterProvider } from "react-router/dom";
import createStore from "react-auth-kit/createStore";
import AuthProvider from "react-auth-kit";
import AppRoutes from "@/routes";
import { AbilityProvider } from "@/contexts/AbilityContext";
import { HelmetProvider } from "react-helmet-async";
import { BreadcrumbProvider } from "@/contexts/BreadcrumbContext";

// Créés une seule fois, hors du rendu : recréer le routeur remonterait toute
// l'application et repartirait d'un store d'auth neuf.
const router = createBrowserRouter(createRoutesFromElements(AppRoutes));

const store = createStore({
  authName: "_auth_en_develop",
  authType: "localstorage",
});

function App() {
  return (
    <HelmetProvider>
      <BreadcrumbProvider>
        <AuthProvider store={store}>
          <AbilityProvider>
            <RouterProvider router={router} />
          </AbilityProvider>
        </AuthProvider>
      </BreadcrumbProvider>
    </HelmetProvider>
  );
}

export default App;
