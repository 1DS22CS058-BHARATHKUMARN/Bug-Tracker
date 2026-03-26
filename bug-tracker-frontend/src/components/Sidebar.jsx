import React from "react";
import { NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import "../styles/sidebar.css";

const navItems = [
  {
    label: "Dashboard",
    icon: "📊",
    path: "/dashboard",
    roles: ["Admin", "Developer", "Reporter"],
  },
  {
    label: "Bugs",
    icon: "🐞",
    path: "/bugs",
    roles: ["Admin", "Developer", "Reporter"],
  },
  {
    label: "Projects",
    icon: "📁",
    path: "/projects",
    roles: ["Admin", "Developer", "Reporter"],
  },
  {
    label: "Notifications",
    icon: "🔔",
    path: "/notifications",
    roles: ["Admin", "Developer", "Reporter"],
  },
];

function Sidebar() {
  const { user } = useSelector((state) => state.auth);

  const filteredItems = navItems.filter(
    (item) => user && item.roles.includes(user.role)
  );

  return (
    <aside className="app-sidebar">
      <div className="sidebar-section-title">MAIN MENU</div>
      <ul className="sidebar-nav">
        {filteredItems.map((item) => (
          <li key={item.path}>
            <NavLink
              to={item.path}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span className="sidebar-label">{item.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>

      {/* User Role Section at Bottom */}
      {user && (
        <div className="sidebar-footer">
          <div className="sidebar-user-info">
            <div className="sidebar-avatar">
              {user.username?.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="sidebar-username">{user.username}</div>
              <div className="sidebar-role">{user.role}</div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}

export default Sidebar;