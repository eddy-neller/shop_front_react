import React from "react";
import { Navigate, Outlet, useLocation } from "react-router";
import { useIsAuthenticated } from "@/features/Auth/hooks/useAuthSession";
import { readRequestedPath } from "@/features/Auth/utils/requestedPath";

interface GuestOnlyOutletProps {
  fallbackPath?: string;
}

const DEFAULT_REDIRECT_PATH = "/user";

const GuestOnlyOutlet: React.FC<GuestOnlyOutletProps> = ({
  fallbackPath = DEFAULT_REDIRECT_PATH,
}) => {
  const isAuthenticated = useIsAuthenticated();
  const location = useLocation();

  // La session s'ouvre pendant que la page de connexion est affichée : on
  // renvoie vers la page demandée, comme useLogin.
  if (isAuthenticated) {
    return (
      <Navigate
        to={readRequestedPath(location.state) ?? fallbackPath}
        replace
      />
    );
  }

  return <Outlet />;
};

export default GuestOnlyOutlet;
