import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Navbar from "../Navbar";
import "./repo.css";

const API_BASE = "http://localhost:3002";

const RepoList = () => {
  const [repositories, setRepositories] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [visibilityFilter, setVisibilityFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const userId = localStorage.getItem("userId");

  const loadRepos = async () => {
    if (!userId) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError("");
      const res = await axios.get(`${API_BASE}/repo/user/${userId}`);
      setRepositories(
        Array.isArray(res.data?.repositories) ? res.data.repositories : []
      );
    } catch (err) {
      setError("Failed to load your repositories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRepos();
  }, [userId]);

  const handleToggleVisibility = async (repoId) => {
    try {
      const res = await axios.patch(`${API_BASE}/repo/toggle/${repoId}`);
      const updated = res.data?.repository;
      if (updated) {
        setRepositories((prev) =>
          prev.map((r) => (r._id === repoId ? updated : r))
        );
      }
    } catch {
      setError("Could not toggle repository visibility.");
    }
  };

  const handleDelete = async (repoId, repoName) => {
    if (!window.confirm(`Delete repository "${repoName}"?`)) return;
    try {
      await axios.delete(`${API_BASE}/repo/delete/${repoId}`);
      setRepositories((prev) => prev.filter((r) => r._id !== repoId));
    } catch {
      setError("Could not delete repository.");
    }
  };

  const filtered = repositories.filter((repo) => {
    const matchesSearch =
      repo.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (repo.description || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesVisibility =
      visibilityFilter === "all" ||
      (visibilityFilter === "public" && repo.visibility !== false) ||
      (visibilityFilter === "private" && repo.visibility === false);
    return matchesSearch && matchesVisibility;
  });

  return (
    <>
      <Navbar />
      <main className="page-container">
        <div className="repo-toolbar">
          <div>
            <h1 style={{ fontSize: 26, marginBottom: 4 }}>Your Repositories</h1>
            <p className="muted" style={{ margin: 0 }}>
              {repositories.length}{" "}
              {repositories.length === 1 ? "repository" : "repositories"} total
            </p>
          </div>
          <Link to="/create">
            <button type="button" className="btn-primary">
              + New Repository
            </button>
          </Link>
        </div>

        <div className="repo-toolbar">
          <div className="repo-toolbar-controls">
            <input
              type="text"
              placeholder="Find a repository..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <select
              value={visibilityFilter}
              onChange={(e) => setVisibilityFilter(e.target.value)}
            >
              <option value="all">Type: All</option>
              <option value="public">Public</option>
              <option value="private">Private</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="alert-error" style={{ marginBottom: 16 }}>
            {error}
          </div>
        )}

        {loading ? (
          <p className="muted">Loading repositories...</p>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <h3>
              {repositories.length === 0
                ? "You don't have any repositories yet"
                : "No repositories match your filter"}
            </h3>
            <p>
              {repositories.length === 0
                ? "Create your first repository to start tracking files and issues."
                : "Try a different search query or visibility filter."}
            </p>
            {repositories.length === 0 && (
              <Link to="/create">
                <button type="button" className="btn-primary">
                  Create your first repository
                </button>
              </Link>
            )}
          </div>
        ) : (
          <div className="repo-grid">
            {filtered.map((repo) => (
              <div key={repo._id} className="repo-card">
                <div>
                  <div className="repo-card-header">
                    <Link to={`/repo/${repo._id}`} className="repo-card-title">
                      {repo.name}
                    </Link>
                    <span
                      className={`badge ${repo.visibility === false ? "badge-private" : "badge-public"}`}
                    >
                      {repo.visibility === false ? "Private" : "Public"}
                    </span>
                  </div>
                  <p className="repo-card-desc" style={{ marginTop: 8 }}>
                    {repo.description || "No description provided."}
                  </p>
                </div>

                <div className="repo-card-footer">
                  <span>
                    {Array.isArray(repo.content) ? repo.content.length : 0}{" "}
                    notes
                  </span>
                  <div className="form-actions" style={{ gap: 6 }}>
                    <Link to={`/repo/${repo._id}`}>
                      <button type="button" className="btn-sm">
                        Open
                      </button>
                    </Link>
                    <button
                      type="button"
                      className="btn-sm"
                      onClick={() => handleToggleVisibility(repo._id)}
                    >
                      Make {repo.visibility === false ? "Public" : "Private"}
                    </button>
                    <button
                      type="button"
                      className="btn-sm btn-danger"
                      onClick={() => handleDelete(repo._id, repo.name)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
};

export default RepoList;
