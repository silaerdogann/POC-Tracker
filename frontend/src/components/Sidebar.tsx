import { NavLink } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import "./Sidebar.css";

const navItems = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/customers", label: "Müşteriler" },
  { to: "/products", label: "Ürünler" },
  { to: "/pocs", label: "POC'lar" },
  { to: "/calendar", label: "Takvim" },
];

export function Sidebar() {
  const { user, logout } = useAuth();

  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <span className="sidebar__logo">P</span>
        <span className="sidebar__brand-name">POC Tracker</span>
      </div>

      <nav className="sidebar__nav">
        {navItems.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `sidebar__link ${isActive ? "sidebar__link--active" : ""}`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar__footer">
        <div className="sidebar__user">
          <p className="sidebar__user-name">{user?.name}</p>
          <p className="sidebar__user-email">{user?.email}</p>
        </div>
        <button onClick={logout} className="sidebar__logout">
          Çıkış yap
        </button>
      </div>
    </aside>
  );
}