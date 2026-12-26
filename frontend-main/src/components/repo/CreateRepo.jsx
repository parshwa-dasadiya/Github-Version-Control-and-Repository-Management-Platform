import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import Navbar from "../Navbar";
import "./repo.css";

const API_BASE = "http://localhost:3002";

const CreateRepo = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState(true);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const owner = localStorage.getItem("userId");
    if (!owner) {
      setError("You must be logged in to create a repository.");
      return;
    }

    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Repository name is required.");
      return;
    }

    try {
      setLoading(true);
      const res = await axios.post(`${API_BASE}/repo/create`, {
        owner,
        name: trimmedName,
        description: description.trim(),
        visibility,
        content: content.trim() ? [content.trim()] : [],
        issues: [],
      });

      const newId = res.data.repositoryID;
      navigate(newId ? `/repo/${newId}` : "/");
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Failed to create repository. Repository name may already exist.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="page-container">
        <div className="repo-form-wrapper">
          <div style={{ marginBottom: 20 }}>
            <h1 style={{ fontSize: 26, marginBottom: 6 }}>
              Create a new repository
            </h1>
            <p className="muted" style={{ margin: 0 }}>
              A repository contains all project files, notes, and issue history.
            </p>
          </div>

          <div className="card">
            <form className="repo-form" onSubmit={handleSubmit}>
              {error && <div className="alert-error">{error}</div>}

              <div className="form-group">
                <label htmlFor="repo-name">Repository name *</label>
                <input
                  id="repo-name"
                  type="text"
                  placeholder="e.g. awesome-mern-app"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="repo-desc">Description</label>
                <textarea
                  id="repo-desc"
                  placeholder="Short description of your repository (optional)"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Visibility</label>
                <div className="radio-group">
                  <label
                    className={`radio-option ${visibility ? "selected" : ""}`}
                  >
                    <input
                      type="radio"
                      name="visibility"
                      checked={visibility}
                      onChange={() => setVisibility(true)}
                    />
                    <span>
                      <span className="radio-title">Public</span>
                      <span className="radio-desc">
                        Anyone can see this repository in suggested repos.
                      </span>
                    </span>
                  </label>

                  <label
                    className={`radio-option ${!visibility ? "selected" : ""}`}
                  >
                    <input
                      type="radio"
                      name="visibility"
                      checked={!visibility}
                      onChange={() => setVisibility(false)}
                    />
                    <span>
                      <span className="radio-title">Private</span>
                      <span className="radio-desc">
                        Marked private on your profile and dashboard.
                      </span>
                    </span>
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="repo-content">Initial README / Note</label>
                <textarea
                  id="repo-content"
                  placeholder="# My Project&#10;Optional initial note or file snippet..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
              </div>

              <div className="form-actions">
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={loading}
                >
                  {loading ? "Creating..." : "Create repository"}
                </button>
                <Link to="/">
                  <button type="button">Cancel</button>
                </Link>
              </div>
            </form>
          </div>
        </div>
      </main>
    </>
  );
};

export default CreateRepo;
