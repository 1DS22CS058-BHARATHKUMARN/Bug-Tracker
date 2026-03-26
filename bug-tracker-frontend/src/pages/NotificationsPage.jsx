import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchNotifications,
  fetchUnreadCount,
  markNotificationRead,
  markAllNotificationsRead,
} from "../features/notifications/notificationsSlice";
import Spinner from "../components/Spinner";
import "../styles/notifications.css";

function NotificationsPage() {
  const dispatch = useDispatch();
  const { notifications, unreadCount, loading } = useSelector(
    (state) => state.notifications
  );

  useEffect(() => {
    dispatch(fetchNotifications());
    dispatch(fetchUnreadCount());
  }, []);

  const handleMarkRead = (id) => {
    dispatch(markNotificationRead(id));
  };

  const handleMarkAllRead = () => {
    dispatch(markAllNotificationsRead());
  };

  const getNotificationIcon = (type) => {
    switch (type?.toLowerCase()) {
      case "bug_assigned": return "🐞";
      case "comment_added": return "💬";
      case "status_changed": return "🔄";
      case "bug_resolved": return "✅";
      default: return "🔔";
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

  const unread = notifications.filter((n) => !n.isRead);
  const read = notifications.filter((n) => n.isRead);

  return (
    <div className="notifications-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h4 className="page-title">Notifications</h4>
          <p className="page-subtitle">
            {unreadCount > 0
              ? `You have ${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}`
              : "You're all caught up!"}
          </p>
        </div>
        {unreadCount > 0 && (
          <button className="btn-mark-all" onClick={handleMarkAllRead}>
            ✓ Mark all as read
          </button>
        )}
      </div>

      {loading ? (
        <Spinner />
      ) : notifications.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🔔</div>
          <h5>No notifications yet</h5>
          <p>You'll be notified about bug assignments, comments and status changes.</p>
        </div>
      ) : (
        <div className="notifications-container">
          {/* Unread Section */}
          {unread.length > 0 && (
            <div className="notifications-section">
              <div className="section-label">
                <span className="section-label-text">Unread</span>
                <span className="section-count">{unread.length}</span>
              </div>
              <div className="notifications-list">
                {unread.map((n) => (
                  <div key={n.id} className="notification-card unread">
                    <div className="notification-icon-wrap">
                      <span className="notification-icon">
                        {getNotificationIcon(n.type)}
                      </span>
                      <span className="unread-dot" />
                    </div>
                    <div className="notification-body">
                      <p className="notification-message">{n.message}</p>
                      <span className="notification-time">
                        {getTimeAgo(n.createdAt)}
                      </span>
                    </div>
                    <button
                      className="btn-read"
                      onClick={() => handleMarkRead(n.id)}
                      title="Mark as read"
                    >
                      ✓
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Read Section */}
          {read.length > 0 && (
            <div className="notifications-section">
              <div className="section-label">
                <span className="section-label-text">Earlier</span>
                <span className="section-count">{read.length}</span>
              </div>
              <div className="notifications-list">
                {read.map((n) => (
                  <div key={n.id} className="notification-card read">
                    <div className="notification-icon-wrap">
                      <span className="notification-icon">
                        {getNotificationIcon(n.type)}
                      </span>
                    </div>
                    <div className="notification-body">
                      <p className="notification-message">{n.message}</p>
                      <span className="notification-time">
                        {getTimeAgo(n.createdAt)}
                      </span>
                    </div>
                    <span className="read-label">Read</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationsPage;