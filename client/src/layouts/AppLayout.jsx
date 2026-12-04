// Layout for logged-in pages: navbar on top, page content below.

import { Link, NavLink, Outlet } from "react-router-dom";
import { Brand } from "../components/Brand.jsx";
import { Button } from "../components/Button.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { useReminders } from "../hooks/useReminders.js";
import { NAV_ITEMS } from "../utils/constants.js";

export function AppLayout() {
  const { user, logout } = useAuth();
  const { overdueCount } = useReminders();

  return (
    <>
      <header className="navbar">
        <div className="navbar__inner">
          <Link to="/" aria-label="Dashboard" className="navbar__brand">
            <Brand />
          </Link>
          <nav className="navbar__links" aria-label="Main">
            {NAV_ITEMS.map(({ to, label, end }) => (
              <NavLink key={to} to={to} end={end}>
                {label}
                {to === "/reminders" && overdueCount > 0 && (
                  <span className="nav-count">
                    {overdueCount}
                    <span className="visually-hidden"> overdue</span>
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
          <div className="navbar__user">
            <span>
              <span className="navbar__greeting">Welcome, </span>
              <strong>{user.name.split(" ")[0]}</strong>
            </span>
            <Button variant="secondary" onClick={logout}>
              Log out
            </Button>
          </div>
        </div>
      </header>
      <main className="shell">
        <Outlet />
      </main>
    </>
  );
}
