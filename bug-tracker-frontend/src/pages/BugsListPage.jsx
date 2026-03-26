import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchBugs } from "../features/bugs/bugsSlice";
import { deleteBugApi } from "../api/bugsApi";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Spinner from "../components/Spinner";
import "../styles/bugs.css";

function BugsListPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { bugs, totalCount, loading, error } = useSelector((state) => state.bugs);
  const { user } = useSelector((state) => state.auth);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [pageNumber, setPageNumber] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    dispatch(fetchBugs({ search, status, priority, sortBy, sortOrder, pageNumber, pageSize }));
  }, [search, status, priority, sortBy, sortOrder, pageNumber]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this bug?")) return;
    try {
      await deleteBugApi(id);
      toast.success("Bug deleted successfully");
      dispatch(fetchBugs({ search, status, priority, sortBy, sortOrder, pageNumber, pageSize }));
    } catch {
      toast.error("Failed to delete bug");
    }
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
    setPageNumber(1);
  };

  const getSortIcon = (field) => {
    if (sortBy !== field) return "↕";
    return sortOrder === "asc" ? "↑" : "↓";
  };

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="bugs-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h4 className="page-title">Bugs</h4>
          <p className="page-subtitle">{totalCount} bugs found</p>
        </div>
        {(user?.role === "Admin" || user?.role === "Reporter") && (
          <button className="btn-add" onClick={() => navigate("/bugs/new")}>
            + Report Bug
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <input
          type="text"
          className="search-input"
          placeholder="🔍 Search bugs..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPageNumber(1); }}
        />
        <select
          className="filter-select"
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPageNumber(1); }}
        >
          <option value="">All Status</option>
          <option value="Open">Open</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
          <option value="Closed">Closed</option>
        </select>
        <select
          className="filter-select"
          value={priority}
          onChange={(e) => { setPriority(e.target.value); setPageNumber(1); }}
        >
          <option value="">All Priority</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        <select
          className="filter-select"
          value={`${sortBy}-${sortOrder}`}
          onChange={(e) => {
            const [field, order] = e.target.value.split("-");
            setSortBy(field);
            setSortOrder(order);
            setPageNumber(1);
          }}
        >
          <option value="createdAt-desc">Newest First</option>
          <option value="createdAt-asc">Oldest First</option>
          <option value="priority-asc">Priority (Low-High)</option>
          <option value="priority-desc">Priority (High-Low)</option>
          <option value="title-asc">Title (A-Z)</option>
          <option value="title-desc">Title (Z-A)</option>
        </select>
      </div>

      {/* Content */}
      {loading ? (
        <Spinner />
      ) : error ? (
        <div className="alert alert-danger">{error}</div>
      ) : bugs.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🐞</div>
          <h5>No bugs found</h5>
          <p>Try adjusting your filters or report a new bug.</p>
        </div>
      ) : (
        <div className="bugs-table-wrapper">
          <table className="bugs-table">
            <thead>
              <tr>
                <th onClick={() => handleSort("title")} className="sortable">
                  Title {getSortIcon("title")}
                </th>
                <th>Status</th>
                <th onClick={() => handleSort("priority")} className="sortable">
                  Priority {getSortIcon("priority")}
                </th>
                <th>Project</th>
                <th>Assigned To</th>
                <th onClick={() => handleSort("createdAt")} className="sortable">
                  Created {getSortIcon("createdAt")}
                </th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bugs.map((bug) => (
                <tr key={bug.id}>
                  <td>
                    <span
                      className="bug-title-link"
                      onClick={() => navigate(`/bugs/${bug.id}`)}
                    >
                      {bug.title}
                    </span>
                  </td>
                  <td>
                    <span className={`badge-status status-${bug.status?.toLowerCase().replace(" ", "-")}`}>
                      {bug.status}
                    </span>
                  </td>
                  <td>
                    <span className={`badge-priority priority-${bug.priority?.toLowerCase()}`}>
                      {bug.priority}
                    </span>
                  </td>
                  <td>{bug.projectName || "—"}</td>
                  <td>{bug.assignedToUsername || "Unassigned"}</td>
                  <td>{new Date(bug.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div className="table-actions">
                      <button
                        className="action-icon-btn view"
                        onClick={() => navigate(`/bugs/${bug.id}`)}
                        title="View"
                      >
                        👁view
                      </button>
                      {(user?.role === "Admin" || user?.role === "Reporter") && (
                        <button
                          className="action-icon-btn edit"
                          onClick={() => navigate(`/bugs/${bug.id}/edit`)}
                          title="Edit"
                        >
                          ✏️
                        </button>
                      )}
                      {user?.role === "Admin" && (
                        <button
                          className="action-icon-btn delete"
                          onClick={() => handleDelete(bug.id)}
                          title="Delete"
                        >
                          🗑️
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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

export default BugsListPage;