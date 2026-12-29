import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import type { AuthRole } from "../../lib/auth";
import { useAuth } from "../../hooks/useAuth";

export function RequireAuth({
  role,
  loginPath,
  children,
}: {
  role: AuthRole;
  loginPath: string;
  children: ReactNode;
}) {
  const session = useAuth();
  const location = useLocation();

  if (!session || session.role !== role) {
    return <Navigate to={loginPath} replace state={{ from: location.pathname + location.search }} />;
  }

  return <>{children}</>;
}
