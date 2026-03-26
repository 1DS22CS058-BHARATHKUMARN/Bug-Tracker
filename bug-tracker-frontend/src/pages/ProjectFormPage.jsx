import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createProjectApi, getProjectByIdApi, updateProjectApi } from "../api/projectsApi";
import { toast } from "react-toastify";
import "../styles/projects.css";

function ProjectFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({ name: "", description: "" });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);

  useEffect(() => {
    if (isEdit) {
      setFetching(true);
      getProjectByIdApi(id)
        .then((res) => {
          setForm({
            name: res.data.name || "",
            description: res.data.description || "",
          });
        })
        .catch(() => toast.error("Failed to load project"))
        .finally(() => setFetching(false));
    }
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isEdit) {
        await updateProjectApi(id, form);
        toast.success("Project updated successfully");
      } else {
        await createProjectApi(form);
        toast.success("Project created successfully");
      }
      navigate("/projects");
    } catch {
      toast.error(isEdit ? "Failed to update project" : "Failed to create project");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="p-4">Loading...</div>;

  return (
    <div className="form-page">
      <div className="form-card">
        <div className="form-card-header">
          <button className="back-btn" onClick={() => navigate("/projects")}>
            ← Back
          </button>
          <h4 className="form-title">
            {isEdit ? "Edit Project" : "Create New Project"}
          </h4>
          <p className="form-subtitle">
            {isEdit
              ? "Update the project details below."
              : "Fill in the details to create a new project."}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="form-label">Project Name *</label>
            <input
              type="text"
              name="name"
              className="form-control"
              placeholder="Enter project name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-4">
            <label className="form-label">Description</label>
            <textarea
              name="description"
              className="form-control"
              placeholder="Enter project description (optional)"
              rows={4}
              value={form.description}
              onChange={handleChange}
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn-cancel"
              onClick={() => navigate("/projects")}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-submit"
              disabled={loading}
            >
              {loading ? (
                <span className="spinner-border spinner-border-sm me-2" />
              ) : null}
              {loading
                ? isEdit ? "Updating..." : "Creating..."
                : isEdit ? "Update Project" : "Create Project"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ProjectFormPage;