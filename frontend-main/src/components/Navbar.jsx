import React from "react";
import { Link, useLocation } from "react-router-dom";
import "./navbar.css";
import logo from "../assets/github-mark-white.svg";
import { useAuth } from "../authContext";

const Navbar = () => {
  const location = useLocation();
  const { setCurrentUser } = useAuth();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    setCurrentUser(null);
    window.location.href = "/auth";
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <img src={logo} alt="GitHub Logo" className="navbar-logo" />
          <span className="navbar-title">GitHub</span>
        </Link>

        <nav className="navbar-links">
          <Link
            to="/"
            className={`navbar-link ${location.pathname === "/" ? "active" : ""}`}
          >
            Dashboard
          </Link>
          <Link
            to="/repo"
            className={`navbar-link ${location.pathname === "/repo" ? "active" : ""}`}
          >
            Repositories
          </Link>
          <Link
            to="/create"
            className={`navbar-link navbar-link-primary ${location.pathname === "/create" ? "active" : ""}`}
          >
            + New Repository
          </Link>
          <Link
            to="/profile"
            className={`navbar-link ${location.pathname === "/profile" ? "active" : ""}`}
          >
            Profile
          </Link>
          <button
            type="button"
            className="navbar-logout"
            onClick={handleLogout}
          >
            Logout
          </button>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
