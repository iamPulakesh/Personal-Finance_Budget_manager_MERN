// Centered card layout for the login and register pages.

import { Outlet } from "react-router-dom";
import { Brand } from "../components/Brand.jsx";

export function AuthLayout() {
  return (
    <main className="auth">
      <div className="auth__card">
        <Brand />
        <Outlet />
      </div>
    </main>
  );
}
