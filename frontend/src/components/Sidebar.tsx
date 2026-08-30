import { NavLink, useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import { useAuth } from "../auth/AuthContext";
import { PRODUCTS } from "../data/mockData";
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
  const navigate = useNavigate();
  const [productMenuOpen, setProductMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setProductMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function selectProduct(code: string) {
    setProductMenuOpen(false);
    navigate(`/pocs?product=${code}`);
  }

  return (
    <aside className="sidebar">
      <div className="sidebar__brand" ref={menuRef} style={{ position: "relative" }}>
        <button
          className="sidebar__logo"
          onClick={() => setProductMenuOpen((v) => !v)}
          title="Ürüne göre filtrele"
        >
          P
        </button>
        <span className="sidebar__brand-name">POC Tracker</span>

        {productMenuOpen && (
          <div className="sidebar__product-menu">
            <p className="sidebar__product-menu-title">Ürüne göre filtrele</p>
            {PRODUCTS.map((p) => (
              <button key={p.code} onClick={() => selectProduct(p.code)} className="sidebar__product-menu-item">
                {p.name}
              </button>
            ))}
          </div>
        )}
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
