import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./dashboard.css";
import Navbar from "../Navbar";

const API_BASE = "http://localhost:3002";

const Dashboard = () => {
  const [repositories, setRepositories] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestedRepositories, setSuggestedRepositories] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const userId = localStorage.getItem("userId");

    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");
        const requests = [fetch(`${API_BASE}/repo/all`)];
        if (userId) {
          requests.unshift(fetch(`${API_BASE}/repo/user/${userId}`));
        }
        const responses = await Promise.all(requests);

        if (userId) {
          const userReposData = await responses[0].json();
          setRepositories(
            Array.isArray(userReposData.repositories)
              ? userReposData.repositories
              : []
          );
          const allReposData = await responses[1].json();
          setSuggestedRepositories(
            Array.isArray(allReposData) ? allReposData : []
          );
        } else {
          const allReposData = await responses[0].json();
          setSuggestedRepositories(
            Array.isArray(allReposData) ? allReposData : []
          );
        }
      } catch (err) {
        console.error("Error while fetching repositories: ", err);
        setError(
          "Could not connect to backend server at http://localhost:3002."
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setSearchResults(repositories);
    } else {
      const q = searchQuery.toLowerCase();
      setSearchResults(
        repositories.filter(
          (repo) =>
            repo.name.toLowerCase().includes(q) ||
            (repo.description || "").toLowerCase().includes(q)
        )
      );
    }
  }, [searchQuery, repositories]);

  const publicSuggested = suggestedRepositories.filter(
    (repo) => repo.visibility !== false
  );

  return (
    <>
      <Navbar />
      <main className="page-container">
        {error && (
          <div className="alert-error" style={{ marginBottom: 16 }}>
            {error}
          </div>
        )}

        <div className="dashboard-grid">
          <aside className="dashboard-panel">
            <div className="dashboard-panel-header">
              <h3 className="dashboard-panel-title">Suggested Repositories</h3>
            </div>
            {loading ? (
              <p className="muted" style={{ fontSize: 13, margin: 0 }}>
                Loading...
              </p>
            ) : publicSuggested.length === 0 ? (
              <p className="muted" style={{ fontSize: 13, margin: 0 }}>
                No public repositories yet. Create one to see it here!
              </p>
            ) : (
              <div className="suggested-list">
                {publicSuggested.slice(0, 8).map((repo) => (
                  <Link
                    key={repo._id}
                    to={`/repo/${repo._id}`}
                    className="suggested-item"
                  >
                    <span className="suggested-name">
                      {typeof repo.owner === "object" && repo.owner?.username
                        ? `${repo.owner.username}/${repo.name}`
                        : repo.name}
                    </span>
                    <p className="suggested-desc">
                      {repo.description || "No description"}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </aside>

          <section className="dashboard-panel">
            <div className="dashboard-main-header">
              <h2>Your Repositories</h2>
              <Link to="/create">
                <button type="button" className="btn-primary">
                  + New
                </button>
              </Link>
            </div>

            <input
              type="text"
              className="dashboard-search"
              value={searchQuery}
              placeholder="Find a repository..."
              onChange={(e) => setSearchQuery(e.target.value)}
            />

            {loading ? (
              <p className="muted">Loading your repositories...</p>
            ) : searchResults.length === 0 ? (
              <div className="card" style={{ textAlign: "center", padding: 32 }}>
                <h3 style={{ marginBottom: 6 }}>
                  {repositories.length === 0
                    ? "Start by creating a repository"
                    : "No matching repositories"}
                </h3>
                <p className="muted" style={{ marginBottom: 16 }}>
                  {repositories.length === 0
                    ? "Create your first repository to track notes, visibility, and issues."
                    : "Try a different search term."}
                </p>
                {repositories.length === 0 && (
                  <Link to="/create">
                    <button type="button" className="btn-primary">
                      Create repository
                    </button>
                  </Link>
                )}
              </div>
            ) : (
              <div className="repo-list-stack">
                {searchResults.map((repo) => (
                  <Link
                    key={repo._id}
                    to={`/repo/${repo._id}`}
                    className="dashboard-repo-item"
                  >
                    <div className="dashboard-repo-top">
                      <span className="dashboard-repo-name">{repo.name}</span>
                      <span
                        className={`badge ${repo.visibility === false ? "badge-private" : "badge-public"}`}
                      >
                        {repo.visibility === false ? "Private" : "Public"}
                      </span>
                    </div>
                    <p className="dashboard-repo-desc">
                      {repo.description || "No description provided."}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <aside className="dashboard-panel">
            <div className="dashboard-panel-header">
              <h3 className="dashboard-panel-title">Upcoming Events</h3>
            </div>
            <ul className="events-list">
              <li className="event-item">
                <p className="event-title">Tech Conference</p>
                <p className="event-date">Dec 15</p>
              </li>
              <li className="event-item">
                <p className="event-title">Developer Meetup</p>
                <p className="event-date">Dec 25</p>
              </li>
              <li className="event-item">
                <p className="event-title">React Summit</p>
                <p className="event-date">Jan 5</p>
              </li>
            </ul>
          </aside>
        </div>
      </main>
    </>
  );
};

export default Dashboard;
