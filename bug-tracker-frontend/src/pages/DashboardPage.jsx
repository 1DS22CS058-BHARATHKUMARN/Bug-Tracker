import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchDashboardStats } from "../features/dashboard/dashboardSlice";
import Spinner from "../components/Spinner";
import "../styles/dashboard.css";

// Stat Card Component
function StatCard({ title, value, icon, colorClass }) {
  return (
    <div className={`stat-card ${colorClass}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-info">
        <div className="stat-value">{value ?? 0}</div>
        <div className="stat-title">{title}</div>
      </div>
    </div>
  );
}

// Section Header
function SectionHeader({ title }) {
  return <h5 className="section-header">{title}</h5>;
}

// Helper — normalize status to CSS class name
function statusClass(status) {
  if (!status) return "";
  if (status === "inProgress") return "in-progress";
  return status.toLowerCase().replace(" ", "-");
}

// Bug Row for tables
function BugRow({ bug }) {
  return (
    <tr>
      <td>{bug.title}</td>
      <td>
        <span className={`badge-status status-${statusClass(bug.status)}`}>
          {bug.status}
        </span>
      </td>
      <td>
        <span className={`badge-priority priority-${bug.priority?.toLowerCase()}`}>
          {bug.priority}
        </span>
      </td>
      <td>{bug.projectName || "—"}</td>
    </tr>
  );
}

// Helper — status bar fill color
function statusFillColor(status) {
  switch (status) {
    case "open":       return "#e94560";
    case "inProgress": return "#fd7e14";
    case "resolved":   return "#198754";
    case "closed":     return "#6c757d";
    default:           return "#ccc";
  }
}

// Admin Dashboard
function AdminDashboard({ stats }) {
  return (
    <>
      <div className="stats-grid">
        <StatCard title="Total Bugs"    value={stats.totalBugs}      icon="🐞" colorClass="card-red"    />
        <StatCard title="Open Bugs"     value={stats.openBugs}       icon="🔓" colorClass="card-orange" />
        <StatCard title="Resolved Bugs" value={stats.resolvedBugs}   icon="✅" colorClass="card-green"  />
        <StatCard title="Total Projects" value={stats.totalProjects}  icon="📁" colorClass="card-blue"   />
        <StatCard title="Total Users"   value={stats.totalUsers}     icon="👥" colorClass="card-purple" />
        <StatCard title="In Progress"   value={stats.inProgressBugs} icon="⚙️" colorClass="card-teal"   />
      </div>

      {/* Bugs by Priority */}
      {stats.bugsByPriority && (
        <div className="dashboard-section">
          <SectionHeader title="Bugs by Priority" />
          <div className="priority-grid">
            {Object.entries(stats.bugsByPriority).map(([priority, count]) => (
              <div
                key={priority}
                className={`priority-card priority-card-${priority.toLowerCase()}`}
              >
                <div className="priority-count">{count}</div>
                <div className="priority-label">{priority}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bugs by Status */}
      {stats.bugsByStatus && (
        <div className="dashboard-section">
          <SectionHeader title="Bugs by Status" />
          <div className="status-bar-list">
            {Object.entries(stats.bugsByStatus).map(([status, count]) => {
              const total = stats.totalBugs || 1;
              const percent = Math.round((count / total) * 100);
              return (
                <div key={status} className="status-bar-item">
                  <div className="status-bar-label">
                    <span>{status}</span>
                    <span>{count}</span>
                  </div>
                  <div className="status-bar-track">
                    <div
                      className="status-bar-fill"
                      style={{
                        width: `${percent}%`,
                        background: statusFillColor(status),
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent Bugs Table */}
      {stats.recentBugs?.length > 0 && (
        <div className="dashboard-section">
          <SectionHeader title="Recent Bugs" />
          <div className="table-wrapper">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Project</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentBugs.map((bug) => (
                  <BugRow key={bug.id} bug={bug} />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}

// Developer Dashboard
function DeveloperDashboard({ stats }) {
  return (
    <>
      <div className="stats-grid">
        <StatCard title="Assigned Bugs" value={stats.assignedBugs}   icon="🐞" colorClass="card-red"    />
        <StatCard title="In Progress"   value={stats.inProgressBugs} icon="⚙️" colorClass="card-orange" />
        <StatCard title="Resolved"      value={stats.resolvedBugs}   icon="✅" colorClass="card-green"  />
        <StatCard title="Total Projects" value={stats.totalProjects}  icon="📁" colorClass="card-blue"   />
      </div>

      {stats.recentBugs?.length > 0 && (
        <div className="dashboard-section">
          <SectionHeader title="My Assigned Bugs" />
          <div className="table-wrapper">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Project</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentBugs.map((bug) => (
                  <BugRow key={bug.id} bug={bug} />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}

// Reporter Dashboard
function ReporterDashboard({ stats }) {
  return (
    <>
      <div className="stats-grid">
        <StatCard title="Reported Bugs" value={stats.totalBugs}      icon="🐞" colorClass="card-red"    />
        <StatCard title="Open"          value={stats.openBugs}       icon="🔓" colorClass="card-orange" />
        <StatCard title="Resolved"      value={stats.resolvedBugs}   icon="✅" colorClass="card-green"  />
        <StatCard title="In Progress"   value={stats.inProgressBugs} icon="⚙️" colorClass="card-teal"   />
      </div>

      {stats.recentBugs?.length > 0 && (
        <div className="dashboard-section">
          <SectionHeader title="My Reported Bugs" />
          <div className="table-wrapper">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Project</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentBugs.map((bug) => (
                  <BugRow key={bug.id} bug={bug} />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}

// Main Dashboard Page
function DashboardPage() {
  const dispatch = useDispatch();
  const { stats, loading, error } = useSelector((state) => state.dashboard);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchDashboardStats());
  }, []);

  if (loading) return <Spinner />;
  if (error) return <div className="alert alert-danger m-4">{error}</div>;
  if (!stats) return null;

  return (
    <div className="dashboard-page">
      {/* Page Header */}
      <div className="dashboard-header">
        <div>
          <h4 className="dashboard-title">
            Welcome back, {user?.username} 👋
          </h4>
          <p className="dashboard-subtitle">
            Here's what's happening in your workspace today.
          </p>
        </div>
        <span className={`role-tag role-${user?.role?.toLowerCase()}`}>
          {user?.role}
        </span>
      </div>

      {/* Role-based Dashboard */}
      {user?.role === "Admin"     && <AdminDashboard     stats={stats} />}
      {user?.role === "Developer" && <DeveloperDashboard stats={stats} />}
      {user?.role === "Reporter"  && <ReporterDashboard  stats={stats} />}
    </div>
  );
}

export default DashboardPage;