import { Navigate, Outlet } from "react-router-dom";
import { Spinner } from "../components/Spinner.jsx";
import { useAuth } from "../hooks/useAuth.js";

export function ProtectedRoute() {
  const { user, isInitializing } = useAuth();

  if (isInitializing) return <Spinner />;

  return user ? <Outlet /> : <Navigate to="/login" replace />;
}
