// Lets only logged-out users through; logged-in users go to the dashboard.

import { Navigate, Outlet } from "react-router-dom";
import { Spinner } from "../components/Spinner.jsx";
import { useAuth } from "../hooks/useAuth.js";

export function GuestRoute() {
  const { user, isInitializing } = useAuth();

  if (isInitializing) return <Spinner />;

  return user ? <Navigate to="/" replace /> : <Outlet />;
}
