import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createBugApi, getBugByIdApi, updateBugApi } from "../api/bugsApi";
import { getProjectsApi } from "../api/projectsApi";
import { toast } from "react-toastify";
import "../styles/bugs.css";

function BugFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "Medium",
    status: "Open",
    projectId: "",
  });

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);

  useEffect(() => {
    loadProjects();
    if (isEdit) {
      setFetching(true);
      getBugByIdApi(id)
        .then((res) => {
          const bug = res.data;
          setForm({
            title: bug.title || "",
            description: bug.description || "",
            priority: bug.priority || "Medium",
            status: bug.status || "Open",
            projectId: bug.projectId || "",
          });
        })
        .catch(() => toast.error("Failed to load bug"))
        .finally(() => setFetching(false));
    }
  }, [id]);

  const loadProjects = async () => {
    try {
      const res = await getProjectsApi({ pageSize: 100 });
      setProjects(res.data?.items || res.data || []);
    } catch {
      toast.error("Failed to load projects");
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isEdit) {
        await updateBugApi(id, form);
        toast.success("Bug updated successfully");
      } else {
        await createBugApi(form);
        toast.success("Bug reported successfully");
      }
      navigate("/bugs");
    } catch {
      toast.error(isEdit ? "Failed to update bug" : "Failed to create bug");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="p-4">Loading...</div>;

  return (
    <div className="form-page">
      <div className="form-card">
        <div className="form-card-header">
          <button className="back-btn" onClick={() => navigate("/bugs")}>
            ← Back
          </button>
          <h4 className="form-title">
            {isEdit ? "Edit Bug" : "Report New Bug"}
          </h4>
          <p className="form-subtitle">
            {isEdit
              ? "Update the bug details below."
              : "Fill in the details to report a new bug."}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Title */}
          <div className="mb-4">
            <label className="form-label">Title *</label>
            <input
              type="text"
              name="title"
              className="form-control"
              placeholder="Enter a clear, descriptive title"
              value={form.title}
              onChange={handleChange}
              required
            />
          </div>

          {/* Description */}
          <div className="mb-4">
            <label className="form-label">Description</label>
            <textarea
              name="description"
              className="form-control"
              placeholder="Describe the bug in detail..."
              rows={5}
              value={form.description}
              onChange={handleChange}
            />
          </div>

          {/* Priority & Status Row */}
          <div className="form-row-grid">
            <div className="mb-4">
              <label className="form-label">Priority *</label>
              <select
                name="priority"
                className="form-select"
                value={form.priority}
                onChange={handleChange}
              >
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div className="mb-4">
              <label className="form-label">Status *</label>
              <select
                name="status"
                className="form-select"
                value={form.status}
                onChange={handleChange}
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          </div>

          {/* Project */}
          <div className="mb-4">
            <label className="form-label">Project</label>
            <select
              name="projectId"
              className="form-select"
              value={form.projectId}
              onChange={handleChange}
            >
              <option value="">Select a project (optional)</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn-cancel"
              onClick={() => navigate("/bugs")}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-submit"
              disabled={loading}
            >
              {loading && (
                <span className="spinner-border spinner-border-sm me-2" />
              )}
              {loading
                ? isEdit ? "Updating..." : "Reporting..."
                : isEdit ? "Update Bug" : "Report Bug"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default BugFormPage;