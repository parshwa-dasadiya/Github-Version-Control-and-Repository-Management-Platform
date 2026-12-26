import React, { useEffect, useState } from "react";
import { useNavigate, useRoutes, Navigate } from "react-router-dom";

import Dashboard from "./components/dashboard/Dashboard";
import Profile from "./components/user/Profile";
import Login from "./components/auth/Login";
import Signup from "./components/auth/Signup";
import CreateRepo from "./components/repo/CreateRepo";
import RepoList from "./components/repo/RepoList";
import RepoDetail from "./components/repo/RepoDetail";

import { useAuth } from "./authContext";

const ProjectRoutes = () => {
  const { currentUser, setCurrentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const userIdFromStorage = localStorage.getItem("userId");

    if (userIdFromStorage && userIdFromStorage !== "undefined" && !currentUser) {
      setCurrentUser(userIdFromStorage);
    }

    if (
      (!userIdFromStorage || userIdFromStorage === "undefined") &&
      !["/auth", "/signup"].includes(window.location.pathname)
    ) {
      localStorage.removeItem("token");
      localStorage.removeItem("userId");
      navigate("/auth");
    }

    if (
      userIdFromStorage &&
      userIdFromStorage !== "undefined" &&
      window.location.pathname === "/auth"
    ) {
      navigate("/");
    }
  }, [currentUser, navigate, setCurrentUser]);

  const element = useRoutes([
    { path: "/", element: <Dashboard /> },
    { path: "/auth", element: <Login /> },
    { path: "/signup", element: <Signup /> },
    { path: "/profile", element: <Profile /> },
    { path: "/create", element: <CreateRepo /> },
    { path: "/repo", element: <RepoList /> },
    { path: "/repo/:id", element: <RepoDetail /> },
    { path: "*", element: <Navigate to="/" replace /> },
  ]);

  return element;
};

export default ProjectRoutes;
