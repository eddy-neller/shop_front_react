import { useEffect } from "react";
import { Navigate, Outlet } from "react-router";
import { useIsAuthenticated } from "@/features/Auth/hooks/useAuthSession";
import { getAuthToken, signOut } from "@/lib/auth/authSession";

interface RequireAuthOutletProps {
  fallbackPath: string;
}

// Routes réservées aux membres connectés. Sans session valide, un jeton
// expiré est oublié sans message et la page redirige vers fallbackPath, comme
// le faisait AuthOutlet de react-auth-kit.
const RequireAuthOutlet = ({ fallbackPath }: RequireAuthOutletProps) => {
  const isAuthenticated = useIsAuthenticated();

  useEffect(() => {
    if (!isAuthenticated && getAuthToken()) signOut();
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return <Navigate to={fallbackPath} replace />;
  }

  return <Outlet />;
};

export default RequireAuthOutlet;
