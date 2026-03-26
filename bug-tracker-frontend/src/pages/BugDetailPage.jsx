import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  getBugByIdApi,
  getBugHistoryApi,
  updateBugStatusApi,
  assignBugApi,
} from "../api/bugsApi";
import {
  getCommentsApi,
  addCommentApi,
  updateCommentApi,
  deleteCommentApi,
} from "../api/commentsApi";
import { getTagsApi, assignTagApi, removeTagApi } from "../api/tagsApi";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import Spinner from "../components/Spinner";
import "../styles/bugs.css";

function BugDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [bug, setBug] = useState(null);
  const [history, setHistory] = useState([]);
  const [comments, setComments] = useState([]);
  const [tags, setTags] = useState([]);
  const [allTags, setAllTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("details");

  const [newComment, setNewComment] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editCommentText, setEditCommentText] = useState("");

  const [newStatus, setNewStatus] = useState("");
  const [assignUserId, setAssignUserId] = useState("");
  const [selectedTagId, setSelectedTagId] = useState("");

  useEffect(() => {
    loadAll();
  }, [id]);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [bugRes, historyRes, commentsRes, tagsRes] = await Promise.all([
        getBugByIdApi(id),
        getBugHistoryApi(id),
        getCommentsApi(id),
        getTagsApi(),
      ]);
      setBug(bugRes.data);
      setHistory(historyRes.data || []);
      setComments(commentsRes.data || []);
      setAllTags(tagsRes.data || []);
      // tags are now objects: { id, name }
      setTags(bugRes.data.tags || []);
      setNewStatus(bugRes.data.status);
    } catch {
      toast.error("Failed to load bug details");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async () => {
    try {
      // Fix: backend expects { newStatus }
      await updateBugStatusApi(id, newStatus);
      toast.success("Status updated");
      loadAll();
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleAssign = async () => {
    if (!assignUserId.trim()) return;
    try {
      // Fix: backend expects { assignedToId }
      await assignBugApi(id, parseInt(assignUserId));
      toast.success("Bug assigned");
      setAssignUserId("");
      loadAll();
    } catch {
      toast.error("Failed to assign bug");
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmittingComment(true);
    try {
      await addCommentApi(id, { content: newComment });
      toast.success("Comment added");
      setNewComment("");
      loadAll();
    } catch {
      toast.error("Failed to add comment");
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleEditComment = async (commentId) => {
    try {
      await updateCommentApi(commentId, { content: editCommentText });
      toast.success("Comment updated");
      setEditingCommentId(null);
      loadAll();
    } catch {
      toast.error("Failed to update comment");
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("Delete this comment?")) return;
    try {
      await deleteCommentApi(commentId);
      toast.success("Comment deleted");
      loadAll();
    } catch {
      toast.error("Failed to delete comment");
    }
  };

  const handleAssignTag = async () => {
    if (!selectedTagId) return;
    try {
      await assignTagApi(id, { tagId: parseInt(selectedTagId) });
      toast.success("Tag assigned");
      setSelectedTagId("");
      loadAll();
    } catch {
      toast.error("Failed to assign tag");
    }
  };

  const handleRemoveTag = async (tagId) => {
    try {
      await removeTagApi(id, tagId);
      toast.success("Tag removed");
      loadAll();
    } catch {
      toast.error("Failed to remove tag");
    }
  };

  const getTimeAgo = (dateStr) => {
    const now = new Date();
    const date = new Date(dateStr);
    const diff = Math.floor((now - date) / 1000);
    if (diff < 60) return "just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  if (loading) return <Spinner />;
  if (!bug) return <div className="alert alert-danger m-4">Bug not found</div>;

  return (
    <div className="bug-detail-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <button className="back-btn" onClick={() => navigate("/bugs")}>
            ← Back to Bugs
          </button>
          <h4 className="page-title mt-2">{bug.title}</h4>
          <div className="bug-meta-row">
            <span className={`badge-status status-${bug.status?.toLowerCase().replace(" ", "-")}`}>
              {bug.status}
            </span>
            <span className={`badge-priority priority-${bug.priority?.toLowerCase()}`}>
              {bug.priority}
            </span>
            <span className="meta-text">
              {/* Fix: was bug.reportedByName */}
              Reported by <strong>{bug.reportedByUsername || "Unknown"}</strong>
            </span>
            <span className="meta-text">
              {new Date(bug.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>
        {(user?.role === "Admin" || user?.role === "Reporter") && (
          <button
            className="btn-add"
            onClick={() => navigate(`/bugs/${id}/edit`)}
          >
            ✏️ Edit Bug
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="detail-tabs">
        <button
          className={`tab-btn ${activeTab === "details" ? "active" : ""}`}
          onClick={() => setActiveTab("details")}
        >
          📋 Details
        </button>
        <button
          className={`tab-btn ${activeTab === "comments" ? "active" : ""}`}
          onClick={() => setActiveTab("comments")}
        >
          💬 Comments ({comments.length})
        </button>
        <button
          className={`tab-btn ${activeTab === "history" ? "active" : ""}`}
          onClick={() => setActiveTab("history")}
        >
          🕒 History ({history.length})
        </button>
      </div>

      {/* Details Tab */}
      {activeTab === "details" && (
        <div className="detail-grid">
          <div className="detail-main">
            <div className="detail-card">
              <h6 className="detail-card-title">Description</h6>
              <p className="detail-description">
                {bug.description || "No description provided."}
              </p>
            </div>

            {/* Tags */}
            <div className="detail-card">
              <h6 className="detail-card-title">Tags</h6>
              <div className="tags-row">
                {/* Fix: tags are now objects { id, name } */}
                {tags.map((tag) => (
                  <span key={tag.id} className="tag-chip">
                    {tag.name}
                    {(user?.role === "Admin" || user?.role === "Developer") && (
                      <button
                        className="tag-remove"
                        onClick={() => handleRemoveTag(tag.id)}
                      >
                        ×
                      </button>
                    )}
                  </span>
                ))}
                {tags.length === 0 && (
                  <span className="no-tags">No tags assigned</span>
                )}
              </div>
              {(user?.role === "Admin" || user?.role === "Developer") && (
                <div className="tag-assign-row">
                  <select
                    className="filter-select"
                    value={selectedTagId}
                    onChange={(e) => setSelectedTagId(e.target.value)}
                  >
                    <option value="">Select a tag...</option>
                    {/* Fix: use .some() and compare by id correctly */}
                    {allTags
                      .filter((t) => !tags.some((bt) => bt.id === t.id))
                      .map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                  </select>
                  <button className="btn-add-sm" onClick={handleAssignTag}>
                    + Add Tag
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="detail-sidebar">
            <div className="detail-card">
              <h6 className="detail-card-title">Bug Info</h6>
              <div className="info-list">
                <div className="info-row">
                  <span className="info-label">Project</span>
                  <span className="info-value">{bug.projectName || "—"}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Assigned To</span>
                  {/* Fix: was bug.assignedToName */}
                  <span className="info-value">
                    {bug.assignedToUsername || "Unassigned"}
                  </span>
                </div>
                <div className="info-row">
                  <span className="info-label">Reporter</span>
                  {/* Fix: was bug.reportedByName */}
                  <span className="info-value">{bug.reportedByUsername || "—"}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Created</span>
                  <span className="info-value">
                    {new Date(bug.createdAt).toLocaleDateString()}
                  </span>
                </div>
                {bug.updatedAt && (
                  <div className="info-row">
                    <span className="info-label">Updated</span>
                    <span className="info-value">
                      {new Date(bug.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {(user?.role === "Admin" || user?.role === "Developer") && (
              <div className="detail-card">
                <h6 className="detail-card-title">Update Status</h6>
                <select
                  className="filter-select w-100 mb-2"
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                >
                  {/* Fix: values must match backend allowed statuses exactly */}
                  <option value="Open">Open</option>
                  <option value="InProgress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Closed">Closed</option>
                </select>
                <button className="btn-submit w-100" onClick={handleStatusUpdate}>
                  Update Status
                </button>
              </div>
            )}

            {user?.role === "Admin" && (
              <div className="detail-card">
                <h6 className="detail-card-title">Assign Bug</h6>
                <input
                  type="number"
                  className="search-input w-100 mb-2"
                  placeholder="Enter User ID..."
                  value={assignUserId}
                  onChange={(e) => setAssignUserId(e.target.value)}
                />
                <button className="btn-submit w-100" onClick={handleAssign}>
                  Assign
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Comments Tab */}
      {activeTab === "comments" && (
        <div className="tab-content">
          <form onSubmit={handleAddComment} className="comment-form">
            <div className="comment-input-row">
              <div className="comment-avatar">
                {user?.username?.charAt(0).toUpperCase()}
              </div>
              <textarea
                className="comment-input"
                placeholder="Write a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                rows={3}
              />
            </div>
            <div className="comment-form-actions">
              <button
                type="submit"
                className="btn-submit"
                disabled={submittingComment || !newComment.trim()}
              >
                {submittingComment ? "Posting..." : "Post Comment"}
              </button>
            </div>
          </form>

          {comments.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">💬</div>
              <h6>No comments yet</h6>
              <p>Be the first to comment on this bug.</p>
            </div>
          ) : (
            <div className="comments-list">
              {comments.map((comment) => (
                <div key={comment.id} className="comment-card">
                  <div className="comment-header">
                    <div className="comment-user-info">
                      <div className="comment-avatar">
                        {/* Fix: was comment.authorName, now matches CommentResponseDto */}
                        {comment.authorName?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <span className="comment-author">{comment.authorName}</span>
                        <span className="comment-time">
                          {getTimeAgo(comment.createdAt)}
                        </span>
                      </div>
                    </div>
                    {/* Fix: was comment.authorId, now matches CommentResponseDto */}
                    {(user?.role === "Admin" || comment.authorId === user?.id) && (
                      <div className="comment-actions">
                        <button
                          className="action-icon-btn edit"
                          onClick={() => {
                            setEditingCommentId(comment.id);
                            // Fix: was comment.content, now matches CommentResponseDto
                            setEditCommentText(comment.content);
                          }}
                        >
                          ✏️
                        </button>
                        <button
                          className="action-icon-btn delete"
                          onClick={() => handleDeleteComment(comment.id)}
                        >
                          🗑️
                        </button>
                      </div>
                    )}
                  </div>

                  {editingCommentId === comment.id ? (
                    <div className="comment-edit-box">
                      <textarea
                        className="comment-input"
                        value={editCommentText}
                        onChange={(e) => setEditCommentText(e.target.value)}
                        rows={3}
                      />
                      <div className="comment-form-actions">
                        <button
                          className="btn-cancel"
                          onClick={() => setEditingCommentId(null)}
                        >
                          Cancel
                        </button>
                        <button
                          className="btn-submit"
                          onClick={() => handleEditComment(comment.id)}
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    // Fix: was comment.content, now matches CommentResponseDto
                    <p className="comment-content">{comment.content}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* History Tab */}
      {activeTab === "history" && (
        <div className="tab-content">
          {history.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🕒</div>
              <h6>No history yet</h6>
            </div>
          ) : (
            <div className="history-list">
              {/* Fix: use item.id as key, fix all field names */}
              {history.map((item) => (
                <div key={item.id} className="history-item">
                  <div className="history-dot" />
                  <div className="history-content">
                    <div className="history-text">
                      {/* Fix: was item.changedByName → changedByUsername */}
                      <strong>{item.changedByUsername || "Someone"}</strong>{" "}
                      changed status from{" "}
                      {/* Fix: was item.oldValue → oldStatus */}
                      <span className="history-old">{item.oldStatus || "—"}</span>{" "}
                      to{" "}
                      {/* Fix: was item.newValue → newStatus */}
                      <span className="history-new">{item.newStatus}</span>
                      {item.note && (
                        <span className="history-note"> — {item.note}</span>
                      )}
                    </div>
                    <div className="history-time">
                      {getTimeAgo(item.changedAt)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default BugDetailPage;