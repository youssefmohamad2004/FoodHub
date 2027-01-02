import React, { useState } from "react";

import {
  Link,
  NavLink,
  useNavigate,
} from "react-router-dom";

import {
  ShoppingBag,
  Sun,
  Moon,
  Menu as MenuIcon,
  X,
  UserRound,
  ShieldCheck,
  LogOut,
} from "lucide-react";

import { useCart } from "../../context/CartContext";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";

import "../../styles/navbar-auth.css";

export default function Navbar() {
  const navigate = useNavigate();

  // Cart context
  const { count } = useCart();

  // Theme context
  const { dark, toggle } = useTheme();

  // Authentication context
  const {
    user,
    loading,
    isAuthenticated,
    isAdmin,
    logout,
  } = useAuth();

  // Mobile menu state
  const [open, setOpen] = useState(false);

  // Account destination
  const dashboardPath = isAdmin
    ? "/admin"
    : "/dashboard";

  // Logout function
  function handleLogout() {
    logout();
    setOpen(false);

    navigate("/login", {
      replace: true,
    });
  }

  // Authentication links
  function renderAuthLinks() {
    if (loading) {
      return null;
    }

    // Guest user
    if (!isAuthenticated) {
      return (
        <>
          <Link
            to="/login"
            className="nav-auth-login"
            onClick={() => setOpen(false)}
          >
            Login
          </Link>

          <Link
            to="/signup"
            className="nav-auth-signup"
            onClick={() => setOpen(false)}
          >
            Sign Up
          </Link>
        </>
      );
    }

    // Authenticated user
    return (
      <>
        <Link
          to={dashboardPath}
          className="nav-auth-account"
          title={user?.name}
          onClick={() => setOpen(false)}
        >
          {isAdmin ? (
            <ShieldCheck size={19} />
          ) : (
            <UserRound size={19} />
          )}

          <span>
            {isAdmin ? "Admin Panel" : "My Account"}
          </span>
        </Link>

        <button
          type="button"
          className="nav-auth-logout"
          onClick={handleLogout}
        >
          <LogOut size={17} />

          <span>Logout</span>
        </button>
      </>
    );
  }

  return (
    <header className="topbar">
      <div className="container nav-wrap">

        {/* Brand */}
        <Link
          className="brand"
          to="/"
          onClick={() => setOpen(false)}
        >
          Food<span>Hub.</span>
        </Link>

        {/* Mobile menu button */}
        <button
          type="button"
          className="mobile-toggle"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() =>
            setOpen((previous) => !previous)
          }
        >
          {open ? <X /> : <MenuIcon />}
        </button>

        {/* Navigation links */}
        <nav
          className={
            open ? "nav-links open" : "nav-links"
          }
        >
          {[
            ["/", "Home"],
            ["/about", "About"],
            ["/menu", "Menu"],
            ["/contact", "Contact"],
          ].map(([url, label]) => (
            <NavLink
              key={url}
              end={url === "/"}
              to={url}
              onClick={() => setOpen(false)}
            >
              {label}
            </NavLink>
          ))}

          {/* Mobile authentication */}
          <div className="nav-auth-mobile">
            {renderAuthLinks()}
          </div>

        </nav>

        {/* Navbar actions */}
        <div className="nav-actions">

          {/* Desktop authentication */}
          <div className="nav-auth-desktop">
            {renderAuthLinks()}
          </div>

          {/* Dark mode */}
          <button
            type="button"
            aria-label="Toggle theme"
            className="icon-btn"
            onClick={toggle}
          >
            {dark ? (
              <Sun size={20} />
            ) : (
              <Moon size={20} />
            )}
          </button>

          {/* Shopping cart */}
          <Link
            className="cart-link"
            to="/cart"
            aria-label="Shopping cart"
            onClick={() => setOpen(false)}
          >
            <ShoppingBag size={21} />

            <span className="cart-count">
              {count}
            </span>
          </Link>

        </div>
      </div>
    </header>
  );
}