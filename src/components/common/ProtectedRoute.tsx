import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { signInPath } from "../../lib/authFlow";
import { useAuthStore } from "../../store/authStore";

type ProtectedRouteProps = {
  children: ReactNode;
  allowedRoles?: string[];
  /** Shown on the sign-in page. */
  message?: string;
};

export default function ProtectedRoute({ children, allowedRoles, message }: ProtectedRouteProps) {
  const location = useLocation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);

  if (!isAuthenticated) {
    return <Navigate to={signInPath(location.pathname + location.search)} state={message ? { message } : null} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0 && user?.role) {
    const userRole = user.role.toUpperCase();
    const hasRole = allowedRoles.some((r) => r.toUpperCase() === userRole);
    if (!hasRole) {
      return <Navigate to={userRole === "CLINIC_OWNER" ? "/clinic-dashboard" : "/user-account"} replace />;
    }
  }

  return <>{children}</>;
}
