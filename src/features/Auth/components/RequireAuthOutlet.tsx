import { Navigate, Outlet } from "react-router";
import { useIsAuthenticated } from "@/features/Auth/hooks/useAuthSession";

interface RequireAuthOutletProps {
  fallbackPath: string;
}

// Routes réservées aux membres connectés : sans session valide, redirige vers
// fallbackPath. Un jeton expiré resté en place est traité par MainLayout
// (message « session expirée »).
const RequireAuthOutlet = ({ fallbackPath }: RequireAuthOutletProps) => {
  const isAuthenticated = useIsAuthenticated();

  if (!isAuthenticated) {
    return <Navigate to={fallbackPath} replace />;
  }

  return <Outlet />;
};

export default RequireAuthOutlet;
