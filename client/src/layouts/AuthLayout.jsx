import { Outlet } from "react-router-dom";

export function AuthLayout() {
  return (
    <main className="auth">
      <div className="auth__card">
        <p className="brand">Finance Manager</p>
        <Outlet />
      </div>
    </main>
  );
}
