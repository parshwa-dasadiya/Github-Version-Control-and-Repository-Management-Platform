import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import "./profile.css";
import Navbar from "../Navbar";
import HeatMapProfile from "./HeatMap";
import { useAuth } from "../../authContext";

const API_BASE = "http://localhost:3002";

const Profile = () => {
  const { setCurrentUser } = useAuth();
  const [userDetails, setUserDetails] = useState({
    username: "User",
    email: "",
  });
  const [repos, setRepos] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [isFollowing, setIsFollowing] = useState(false);

  // Edit profile state
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const userId = localStorage.getItem("userId");
    if (!userId) return;

    const fetchAll = async () => {
      try {
        const [profileRes, reposRes] = await Promise.all([
          axios.get(`${API_BASE}/userProfile/${userId}`),
          axios.get(`${API_BASE}/repo/user/${userId}`),
        ]);
        if (profileRes.data) {
          setUserDetails(profileRes.data);
          setEmailInput(profileRes.data.email || "");
        }
        setRepos(
          Array.isArray(reposRes.data?.repositories)
            ? reposRes.data.repositories
            : []
        );
      } catch (err) {
        console.error("Cannot fetch user details: ", err);
        setErrorMessage("Could not load profile details.");
      }
    };

    fetchAll();
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setStatusMessage("");
    setErrorMessage("");
    const userId = localStorage.getItem("userId");
    if (!userId) return;

    try {
      setSaving(true);
      const payload = { email: emailInput.trim() };
      if (passwordInput.trim()) {
        payload.password = passwordInput.trim();
      }
      const res = await axios.put(`${API_BASE}/updateProfile/${userId}`, payload);
      if (res.data) {
        setUserDetails(res.data);
        setEmailInput(res.data.email || "");
      }
      setPasswordInput("");
      setStatusMessage("Profile updated successfully.");
    } catch {
      setErrorMessage("Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    setCurrentUser(null);
    window.location.href = "/auth";
  };

  const initial = (userDetails.username || "U").charAt(0).toUpperCase();

  return (
    <>
      <Navbar />
      <main className="page-container">
        <div className="profile-layout">
          <aside className="profile-sidebar">
            <div className="profile-avatar">{initial}</div>
            <div>
              <h1 className="profile-username">{userDetails.username}</h1>
              {userDetails.email && (
                <p className="profile-email">{userDetails.email}</p>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsFollowing((prev) => !prev)}
            >
              {isFollowing ? "Following" : "Follow"}
            </button>

            <div className="profile-stats">
              <span>
                <strong>{isFollowing ? 11 : 10}</strong> followers
              </span>
              <span>
                <strong>3</strong> following
              </span>
              <span>
                <strong>{repos.length}</strong> repos
              </span>
            </div>

            <button
              type="button"
              className="btn-danger"
              onClick={handleLogout}
              style={{ marginTop: 8 }}
            >
              Logout
            </button>
          </aside>

          <section className="profile-main">
            <div className="profile-tabs">
              <button
                type="button"
                className={`profile-tab ${activeTab === "overview" ? "active" : ""}`}
                onClick={() => setActiveTab("overview")}
              >
                Overview
              </button>
              <button
                type="button"
                className={`profile-tab ${activeTab === "repos" ? "active" : ""}`}
                onClick={() => setActiveTab("repos")}
              >
                Repositories ({repos.length})
              </button>
              <button
                type="button"
                className={`profile-tab ${activeTab === "settings" ? "active" : ""}`}
                onClick={() => setActiveTab("settings")}
              >
                Edit Profile
              </button>
            </div>

            {activeTab === "overview" && (
              <>
                <div className="card heatmap-container">
                  <HeatMapProfile />
                </div>

                <div className="card">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 14,
                    }}
                  >
                    <h3 style={{ margin: 0 }}>Repositories</h3>
                    <Link to="/create">
                      <button type="button" className="btn-primary btn-sm">
                        + New
                      </button>
                    </Link>
                  </div>

                  {repos.length === 0 ? (
                    <p className="muted" style={{ margin: 0 }}>
                      No repositories yet. Create one to get started.
                    </p>
                  ) : (
                    <div className="profile-repo-grid">
                      {repos.slice(0, 6).map((repo) => (
                        <Link
                          key={repo._id}
                          to={`/repo/${repo._id}`}
                          className="profile-repo-card"
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              gap: 8,
                              marginBottom: 4,
                            }}
                          >
                            <span
                              style={{
                                color: "var(--accent-blue)",
                                fontWeight: 600,
                              }}
                            >
                              {repo.name}
                            </span>
                            <span
                              className={`badge ${repo.visibility === false ? "badge-private" : "badge-public"}`}
                            >
                              {repo.visibility === false ? "Private" : "Public"}
                            </span>
                          </div>
                          <p
                            className="muted"
                            style={{ fontSize: 13, margin: 0 }}
                          >
                            {repo.description || "No description"}
                          </p>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {activeTab === "repos" && (
              <div className="card">
                {repos.length === 0 ? (
                  <p className="muted" style={{ margin: 0 }}>
                    You have not created any repositories yet.
                  </p>
                ) : (
                  <div className="profile-repo-grid">
                    {repos.map((repo) => (
                      <Link
                        key={repo._id}
                        to={`/repo/${repo._id}`}
                        className="profile-repo-card"
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: 8,
                            marginBottom: 4,
                          }}
                        >
                          <span
                            style={{
                              color: "var(--accent-blue)",
                              fontWeight: 600,
                            }}
                          >
                            {repo.name}
                          </span>
                          <span
                            className={`badge ${repo.visibility === false ? "badge-private" : "badge-public"}`}
                          >
                            {repo.visibility === false ? "Private" : "Public"}
                          </span>
                        </div>
                        <p
                          className="muted"
                          style={{ fontSize: 13, margin: 0 }}
                        >
                          {repo.description || "No description"}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "settings" && (
              <div className="card">
                <h3 style={{ marginBottom: 14 }}>Edit Profile</h3>
                <form
                  onSubmit={handleUpdateProfile}
                  style={{ display: "flex", flexDirection: "column", gap: 14 }}
                >
                  {errorMessage && (
                    <div className="alert-error">{errorMessage}</div>
                  )}
                  {statusMessage && (
                    <div className="alert-success">{statusMessage}</div>
                  )}
                  <div className="form-group">
                    <label htmlFor="profile-email">Email address</label>
                    <input
                      id="profile-email"
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="profile-password">
                      New password (leave blank to keep current)
                    </label>
                    <input
                      id="profile-password"
                      type="password"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="••••••••"
                    />
                  </div>
                  <div>
                    <button
                      type="submit"
                      className="btn-primary"
                      disabled={saving}
                    >
                      {saving ? "Saving..." : "Save Profile"}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
};

export default Profile;
