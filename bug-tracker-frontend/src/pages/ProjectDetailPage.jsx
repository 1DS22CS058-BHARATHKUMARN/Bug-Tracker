import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  getProjectByIdApi,
  getProjectMembersApi,
  addProjectMemberApi,
  removeProjectMemberApi,
} from "../api/projectsApi";
import { getBugsApi } from "../api/bugsApi";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import Spinner from "../components/Spinner";
import "../styles/projects.css";

function ProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [project, setProject] = useState(null);
  const [members, setMembers] = useState([]);
  const [bugs, setBugs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newMemberUserId, setNewMemberUserId] = useState("");
  const [newMemberRole, setNewMemberRole] = useState("Developer");
  const [addingMember, setAddingMember] = useState(false);
  const [activeTab, setActiveTab] = useState("bugs");

  useEffect(() => {
    loadAll();
  }, [id]);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [projectRes, membersRes, bugsRes] = await Promise.all([
        getProjectByIdApi(id),
        getProjectMembersApi(id),
        getBugsApi({ projectId: id, pageSize: 50 }),
      ]);
      setProject(projectRes.data);
      setMembers(membersRes.data);
      setBugs(bugsRes.data?.items || bugsRes.data || []);
    } catch {
      toast.error("Failed to load project details");
    } finally {
      setLoading(false);
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!newMemberUserId.trim()) return;
    setAddingMember(true);
    try {
      await addProjectMemberApi(id, {
        userId: parseInt(newMemberUserId),
        role: newMemberRole,
      });
      toast.success("Member added successfully");
      setNewMemberUserId("");
      setNewMemberRole("Developer");
      loadAll();
    } catch {
      toast.error("Failed to add member");
    } finally {
      setAddingMember(false);
    }
  };

  const handleRemoveMember = async (userId) => {
    if (!window.confirm("Remove this member from the project?")) return;
    try {
      await removeProjectMemberApi(id, userId);
      toast.success("Member removed");
      loadAll();
    } catch {
      toast.error("Failed to remove member");
    }
  };

  if (loading) return <Spinner />;
  if (!project) return <div className="alert alert-danger m-4">Project not found</div>;

  return (
    <div className="project-detail-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <button className="back-btn" onClick={() => navigate("/projects")}>
            ← Back to Projects
          </button>
          <h4 className="page-title mt-2">{project.name}</h4>
          <p className="page-subtitle">{project.description || "No description"}</p>
        </div>
        {user?.role === "Admin" && (
          <button
            className="btn-add"
            onClick={() => navigate(`/projects/${id}/edit`)}
          >
            ✏️ Edit Project
          </button>
        )}
      </div>

      {/* Stats Row */}
      <div className="detail-stats-row">
        <div className="detail-stat-card">
          <div className="detail-stat-value">{bugs.length}</div>
          <div className="detail-stat-label">Total Bugs</div>
        </div>
        <div className="detail-stat-card">
          <div className="detail-stat-value">
            {bugs.filter((b) => b.status === "Open").length}
          </div>
          <div className="detail-stat-label">Open</div>
        </div>
        <div className="detail-stat-card">
          <div className="detail-stat-value">
            {bugs.filter((b) => b.status === "Resolved").length}
          </div>
          <div className="detail-stat-label">Resolved</div>
        </div>
        <div className="detail-stat-card">
          <div className="detail-stat-value">{members.length}</div>
          <div className="detail-stat-label">Members</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="detail-tabs">
        <button
          className={`tab-btn ${activeTab === "bugs" ? "active" : ""}`}
          onClick={() => setActiveTab("bugs")}
        >
          🐞 Bugs ({bugs.length})
        </button>
        <button
          className={`tab-btn ${activeTab === "members" ? "active" : ""}`}
          onClick={() => setActiveTab("members")}
        >
          👥 Members ({members.length})
        </button>
      </div>

      {/* Bugs Tab */}
      {activeTab === "bugs" && (
        <div className="tab-content">
          <div className="tab-content-header">
            <span>All bugs in this project</span>
            {(user?.role === "Admin" || user?.role === "Reporter") && (
              <button
                className="btn-add-sm"
                onClick={() => navigate("/bugs/new")}
              >
                + Report Bug
              </button>
            )}
          </div>
          {bugs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🐞</div>
              <h6>No bugs reported yet</h6>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="detail-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Status</th>
                    <th>Priority</th>
                    <th>Assigned To</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {bugs.map((bug) => (
                    <tr key={bug.id}>
                      <td>{bug.title}</td>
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
                      <td>{bug.assignedToUsername || "Unassigned"}</td>
                      <td>
                        <button
                          className="link-btn"
                          onClick={() => navigate(`/bugs/${bug.id}`)}
                        >
                          View →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Members Tab */}
      {activeTab === "members" && (
        <div className="tab-content">
          {/* Add Member Form (Admin only) */}
          {user?.role === "Admin" && (
            <form className="add-member-form" onSubmit={handleAddMember}>
              <input
                type="number"
                className="search-input"
                placeholder="Enter User ID..."
                value={newMemberUserId}
                onChange={(e) => setNewMemberUserId(e.target.value)}
              />
              <select
                className="search-input"
                value={newMemberRole}
                onChange={(e) => setNewMemberRole(e.target.value)}
              >
                <option value="Developer">Developer</option>
                <option value="Reporter">Reporter</option>
                <option value="Admin">Admin</option>
              </select>
              <button
                type="submit"
                className="btn-add-sm"
                disabled={addingMember}
              >
                {addingMember ? "Adding..." : "+ Add Member"}
              </button>
            </form>
          )}

          {members.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">👥</div>
              <h6>No members yet</h6>
            </div>
          ) : (
            <div className="members-list">
              {members.map((member) => (
                <div key={member.id} className="member-card">
                  <div className="member-avatar">
                    {member.username?.charAt(0).toUpperCase()}
                  </div>
                  <div className="member-info">
                    <div className="member-name">{member.username}</div>
                    <div className="member-email">{member.email}</div>
                  </div>
                  <span className={`role-badge-sm role-${member.role?.toLowerCase()}`}>
                    {member.role}
                  </span>
                  {user?.role === "Admin" && (
                    <button
                      className="remove-btn"
                      onClick={() => handleRemoveMember(member.userId)} // ✅ fixed: was member.id
                      title="Remove member"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ProjectDetailPage;