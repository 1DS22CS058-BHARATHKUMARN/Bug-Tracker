import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout } from "../features/auth/authSlice";
import { fetchUnreadCount, fetchNotifications } from "../features/notifications/notificationsSlice";
import { toast } from "react-toastify";
import "../styles/navbar.css";

function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { unreadCount } = useSelector((state) => state.notifications);

  useEffect(() => {
    dispatch(fetchUnreadCount());
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    toast.info("Logged out successfully");
    navigate("/login");
  };

  const getRoleBadgeClass = (role) => {
    switch (role) {
      case "Admin": return "badge-admin";
      case "Developer": return "badge-developer";
      case "Reporter": return "badge-reporter";
      default: return "badge-secondary";
    }
  };

  return (
    <nav className="app-navbar">
      {/* Left — Brand */}
      <div className="navbar-brand-section">
        <span className="navbar-bug-icon">🐛</span>
        <span className="navbar-brand-text">BugTracker</span>
      </div>

      {/* Right — Notifications + User + Logout */}
      <div className="navbar-right">
        {/* Notification Bell */}
        <button
          className="navbar-icon-btn"
          onClick={() => navigate("/notifications")}
          title="Notifications"
        >
          <span className="bell-icon">🔔</span>
          {unreadCount > 0 && (
            <span className="notification-badge">{unreadCount}</span>
          )}
        </button>

        {/* User Info */}
        {user && (
          <div className="navbar-user">
            <div className="user-avatar">
              {user.username?.charAt(0).toUpperCase()}
            </div>
            <div className="user-info">
              <span className="user-name">{user.username}</span>
              <span className={`role-badge ${getRoleBadgeClass(user.role)}`}>
                {user.role}
              </span>
            </div>
          </div>
        )}

        {/* Logout Button */}
        <button className="logout-btn" onClick={handleLogout} title="Logout">
          <span>⏻</span>
          <span className="logout-text">Logout</span>
        </button>
      </div>
    </nav>
  );
}

export default Navbar;