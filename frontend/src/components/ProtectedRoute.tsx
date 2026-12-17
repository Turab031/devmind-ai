import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

export function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) {
    return <div className="grid min-h-screen place-items-center"><Loader2 className="animate-spin text-brand-400" /></div>;
  }
  return user ? <Outlet /> : <Navigate to="/login" state={{ from: location.pathname }} replace />;
}

/** Keeps signed-in users out of login/register. */
export function GuestRoute() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/app" replace /> : <Outlet />;
}
