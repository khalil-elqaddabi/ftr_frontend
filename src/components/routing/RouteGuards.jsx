import { Navigate, Outlet, useLocation } from "react-router-dom";

export function RequireAuth({ session }) {
  const location = useLocation();
  if (!session) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}

export function RequireRole({ session, role }) {
  if (session?.user?.role !== role) return <Navigate to="/403" replace />;
  return <Outlet />;
}
