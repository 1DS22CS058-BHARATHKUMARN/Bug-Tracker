import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchProjects } from "../features/projects/projectsSlice";
import { deleteProjectApi } from "../api/projectsApi";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Spinner from "../components/Spinner";
import "../styles/projects.css";

function ProjectsListPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { projects, totalCount, loading, error } = useSelector((state) => state.projects);
  const { user } = useSelector((state) => state.auth);

  const [search, setSearch] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const pageSize = 8;

  useEffect(() => {
    dispatch(fetchProjects({ search, pageNumber, pageSize }));
  }, [search, pageNumber]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this project?")) return;
    try {
      await deleteProjectApi(id);
      toast.success("Project deleted successfully");
      dispatch(fetchProjects({ search, pageNumber, pageSize }));
    } catch {
      toast.error("Failed to delete project");
    }
  };

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="projects-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h4 className="page-title">Projects</h4>
          <p className="page-subtitle">{totalCount} projects found</p>
        </div>
        {(user?.role === "Admin") && (
          <button
            className="btn-add"
            onClick={() => navigate("/projects/new")}
          >
            + New Project
          </button>
        )}
      </div>

      {/* Search */}
      <div className="filter-bar">
        <input
          type="text"
          className="search-input"
          placeholder="🔍 Search projects..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPageNumber(1);
          }}
        />
      </div>

      {/* Content */}
      {loading ? (
        <Spinner />
      ) : error ? (
        <div className="alert alert-danger">{error}</div>
      ) : projects.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📁</div>
          <h5>No projects found</h5>
          <p>Try a different search or create a new project.</p>
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map((project) => (
            <div key={project.id} className="project-card">
              <div className="project-card-header">
                <div className="project-icon">📁</div>
                <div className="project-actions">
                  {user?.role === "Admin" && (
                    <>
                      <button
                        className="action-btn edit-btn"
                        onClick={() => navigate(`/projects/${project.id}/edit`)}
                        title="Edit"
                      >
                        ✏️
                      </button>
                      <button
                        className="action-btn delete-btn"
                        onClick={() => handleDelete(project.id)}
                        title="Delete"
                      >
                        🗑️
                      </button>
                    </>
                  )}
                </div>
              </div>

              <h5
                className="project-name"
                onClick={() => navigate(`/projects/${project.id}`)}
              >
                {project.name}
              </h5>
              <p className="project-description">
                {project.description || "No description provided."}
              </p>

              <div className="project-meta">
                <span className="meta-item">
                  🐞 {project.totalBugs  ?? 0} Bugs
                </span>
                <span className="meta-item">
                  👥 {project.memberCount ?? 0} Members
                </span>
              </div>

              <button
                className="view-btn"
                onClick={() => navigate(`/projects/${project.id}`)}
              >
                View Project →
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination-bar">
          <button
            className="page-btn"
            disabled={pageNumber === 1}
            onClick={() => setPageNumber((p) => p - 1)}
          >
            ← Prev
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              className={`page-btn ${pageNumber === page ? "active" : ""}`}
              onClick={() => setPageNumber(page)}
            >
              {page}
            </button>
          ))}
          <button
            className="page-btn"
            disabled={pageNumber === totalPages}
            onClick={() => setPageNumber((p) => p + 1)}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}

export default ProjectsListPage;