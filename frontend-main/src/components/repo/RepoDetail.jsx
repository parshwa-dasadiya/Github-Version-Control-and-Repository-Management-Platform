import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import Navbar from "../Navbar";
import "./repo.css";

const API_BASE = "http://localhost:3002";

const RepoDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const currentUserId = localStorage.getItem("userId");

  const [repo, setRepo] = useState(null);
  const [issues, setIssues] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Edit repo state
  const [description, setDescription] = useState("");
  const [newContent, setNewContent] = useState("");
  const [savingRepo, setSavingRepo] = useState(false);

  // Issue form state
  const [issueTitle, setIssueTitle] = useState("");
  const [issueDescription, setIssueDescription] = useState("");
  const [creatingIssue, setCreatingIssue] = useState(false);

  const loadRepo = async () => {
    try {
      setLoading(true);
      setError("");
      const [repoRes, issuesRes] = await Promise.all([
        axios.get(`${API_BASE}/repo/${id}`),
        axios.get(`${API_BASE}/issue/all?repository=${id}`),
      ]);
      const found = Array.isArray(repoRes.data)
        ? repoRes.data[0]
        : repoRes.data;
      if (!found) {
        setError("Repository not found.");
        setRepo(null);
      } else {
        setRepo(found);
        setDescription(found.description || "");
      }
      setIssues(Array.isArray(issuesRes.data) ? issuesRes.data : []);
    } catch {
      setError("Failed to load repository details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRepo();
  }, [id]);

  const ownerId =
    typeof repo?.owner === "object" ? repo?.owner?._id : repo?.owner;
  const isOwner = Boolean(currentUserId && ownerId && currentUserId === ownerId);

  const handleUpdateRepo = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      setSavingRepo(true);
      const res = await axios.put(`${API_BASE}/repo/update/${id}`, {
        description: description.trim(),
        content: newContent.trim(),
      });
      if (res.data?.repository) {
        setRepo((prev) => ({
          ...res.data.repository,
          owner: prev?.owner || res.data.repository.owner,
        }));
      }
      setNewContent("");
      setMessage("Repository updated successfully.");
    } catch {
      setError("Failed to update repository.");
    } finally {
      setSavingRepo(false);
    }
  };

  const handleToggleVisibility = async () => {
    setError("");
    setMessage("");
    try {
      const res = await axios.patch(`${API_BASE}/repo/toggle/${id}`);
      if (res.data?.repository) {
        setRepo((prev) => ({
          ...res.data.repository,
          owner: prev?.owner || res.data.repository.owner,
        }));
        setMessage(
          `Repository is now ${res.data.repository.visibility === false ? "Private" : "Public"}.`
        );
      }
    } catch {
      setError("Failed to toggle visibility.");
    }
  };

  const handleDeleteRepo = async () => {
    if (!window.confirm(`Permanently delete "${repo?.name}"?`)) return;
    try {
      await axios.delete(`${API_BASE}/repo/delete/${id}`);
      navigate("/repo");
    } catch {
      setError("Failed to delete repository.");
    }
  };

  const handleCreateIssue = async (e) => {
    e.preventDefault();
    if (!issueTitle.trim() || !issueDescription.trim()) return;
    setError("");
    setMessage("");
    try {
      setCreatingIssue(true);
      const res = await axios.post(`${API_BASE}/issue/create`, {
        title: issueTitle.trim(),
        description: issueDescription.trim(),
        repository: id,
      });
      if (res.data?._id) {
        setIssues((prev) => [res.data, ...prev]);
        setIssueTitle("");
        setIssueDescription("");
        setMessage("Issue created.");
      }
    } catch {
      setError("Failed to create issue.");
    } finally {
      setCreatingIssue(false);
    }
  };

  const handleToggleIssueStatus = async (issue) => {
    setError("");
    const nextStatus = issue.status === "open" ? "closed" : "open";
    try {
      const res = await axios.put(`${API_BASE}/issue/update/${issue._id}`, {
        title: issue.title,
        description: issue.description,
        status: nextStatus,
      });
      const updated = res.data?.issue || { ...issue, status: nextStatus };
      setIssues((prev) =>
        prev.map((item) => (item._id === issue._id ? updated : item))
      );
    } catch {
      setError("Failed to update issue status.");
    }
  };

  const handleDeleteIssue = async (issueId) => {
    if (!window.confirm("Delete this issue?")) return;
    setError("");
    try {
      await axios.delete(`${API_BASE}/issue/delete/${issueId}`);
      setIssues((prev) => prev.filter((item) => item._id !== issueId));
    } catch {
      setError("Failed to delete issue.");
    }
  };

  const validContent = Array.isArray(repo?.content)
    ? repo.content.filter((item) => typeof item === "string" && item.trim())
    : [];

  return (
    <>
      <Navbar />
      <main className="page-container">
        <div style={{ marginBottom: 14 }}>
          <Link to="/repo" className="muted">
            ← Back to repositories
          </Link>
        </div>

        {loading ? (
          <p className="muted">Loading repository...</p>
        ) : !repo ? (
          <div className="empty-state">
            <h3>{error || "Repository not found"}</h3>
            <Link to="/">
              <button type="button" className="btn-primary">
                Go to Dashboard
              </button>
            </Link>
          </div>
        ) : (
          <>
            <div className="repo-detail-header">
              <div>
                <div className="repo-detail-title-row">
                  <h1>
                    {typeof repo.owner === "object" && repo.owner?.username
                      ? `${repo.owner.username} / `
                      : ""}
                    {repo.name}
                  </h1>
                  <span
                    className={`badge ${repo.visibility === false ? "badge-private" : "badge-public"}`}
                  >
                    {repo.visibility === false ? "Private" : "Public"}
                  </span>
                </div>
                <p className="muted" style={{ marginTop: 8, marginBottom: 0 }}>
                  {repo.description || "No description provided."}
                </p>
              </div>

              {isOwner && (
                <div className="repo-detail-actions">
                  <button type="button" onClick={handleToggleVisibility}>
                    Make {repo.visibility === false ? "Public" : "Private"}
                  </button>
                  <button
                    type="button"
                    className="btn-danger"
                    onClick={handleDeleteRepo}
                  >
                    Delete Repository
                  </button>
                </div>
              )}
            </div>

            {error && (
              <div className="alert-error" style={{ marginBottom: 16 }}>
                {error}
              </div>
            )}
            {message && (
              <div className="alert-success" style={{ marginBottom: 16 }}>
                {message}
              </div>
            )}

            <div className="repo-tabs">
              <button
                type="button"
                className={`repo-tab ${activeTab === "overview" ? "active" : ""}`}
                onClick={() => setActiveTab("overview")}
              >
                Code & Notes ({validContent.length})
              </button>
              <button
                type="button"
                className={`repo-tab ${activeTab === "issues" ? "active" : ""}`}
                onClick={() => setActiveTab("issues")}
              >
                Issues ({issues.length})
              </button>
            </div>

            {activeTab === "overview" ? (
              <div className="section-stack">
                <div className="card">
                  <h3 style={{ marginBottom: 12 }}>Repository Content</h3>
                  {validContent.length === 0 ? (
                    <p className="muted" style={{ margin: 0 }}>
                      No notes or file snippets added yet.
                    </p>
                  ) : (
                    <ul className="content-list">
                      {validContent.map((entry, idx) => (
                        <li key={idx} className="content-item">
                          {entry}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {isOwner && (
                  <div className="card">
                    <h3 style={{ marginBottom: 12 }}>
                      Update Description or Add Note
                    </h3>
                    <form className="repo-form" onSubmit={handleUpdateRepo}>
                      <div className="form-group">
                        <label htmlFor="edit-desc">Description</label>
                        <input
                          id="edit-desc"
                          type="text"
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          placeholder="Repository description"
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="add-note">Add file / note entry</label>
                        <textarea
                          id="add-note"
                          value={newContent}
                          onChange={(e) => setNewContent(e.target.value)}
                          placeholder="Paste a snippet, README section, or commit note..."
                        />
                      </div>
                      <div className="form-actions">
                        <button
                          type="submit"
                          className="btn-primary"
                          disabled={savingRepo}
                        >
                          {savingRepo ? "Saving..." : "Save Changes"}
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            ) : (
              <div className="section-stack">
                <div className="card">
                  <h3 style={{ marginBottom: 12 }}>Open a New Issue</h3>
                  <form className="repo-form" onSubmit={handleCreateIssue}>
                    <div className="form-group">
                      <label htmlFor="issue-title">Title *</label>
                      <input
                        id="issue-title"
                        type="text"
                        placeholder="Short summary of the issue"
                        value={issueTitle}
                        onChange={(e) => setIssueTitle(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="issue-desc">Description *</label>
                      <textarea
                        id="issue-desc"
                        placeholder="Describe the bug or feature request..."
                        value={issueDescription}
                        onChange={(e) => setIssueDescription(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-actions">
                      <button
                        type="submit"
                        className="btn-primary"
                        disabled={creatingIssue}
                      >
                        {creatingIssue ? "Submitting..." : "Submit Issue"}
                      </button>
                    </div>
                  </form>
                </div>

                {issues.length === 0 ? (
                  <div className="empty-state">
                    <h3>No issues yet</h3>
                    <p style={{ marginBottom: 0 }}>
                      Use the form above to track bugs or tasks for this
                      repository.
                    </p>
                  </div>
                ) : (
                  <div className="issues-list">
                    {issues.map((issue) => (
                      <div key={issue._id} className="issue-item">
                        <div className="issue-main">
                          <div className="issue-title-row">
                            <span className="issue-title">{issue.title}</span>
                            <span
                              className={`badge ${issue.status === "open" ? "badge-open" : "badge-closed"}`}
                            >
                              {issue.status}
                            </span>
                          </div>
                          <p className="issue-desc">{issue.description}</p>
                        </div>
                        <div className="issue-actions">
                          <button
                            type="button"
                            className="btn-sm"
                            onClick={() => handleToggleIssueStatus(issue)}
                          >
                            {issue.status === "open" ? "Close" : "Reopen"}
                          </button>
                          <button
                            type="button"
                            className="btn-sm btn-danger"
                            onClick={() => handleDeleteIssue(issue._id)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
};

export default RepoDetail;
