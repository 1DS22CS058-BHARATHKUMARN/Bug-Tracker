import React, { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchCurrentUser } from "./features/auth/authSlice";

import PrivateRoute from "./components/PrivateRoute";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import ErrorBoundary from "./components/ErrorBoundary";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import BugsListPage from "./pages/BugsListPage";
import BugDetailPage from "./pages/BugDetailPage";
import BugFormPage from "./pages/BugFormPage";
import ProjectsListPage from "./pages/ProjectsListPage";
import ProjectDetailPage from "./pages/ProjectDetailPage";
import ProjectFormPage from "./pages/ProjectFormPage";
import NotificationsPage from "./pages/NotificationsPage";


import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./styles/errorboundary.css";

function Layout({ children }) {
  return (
    <>
      <Navbar />
      <Sidebar />
      <div className="main-content">{children}</div>
    </>
  );
}

function App() {
  const dispatch = useDispatch();
  const { token } = useSelector((state) => state.auth);

  useEffect(() => {
    if (token) {
      dispatch(fetchCurrentUser());
    }
  }, [token]);

  return (
    <ErrorBoundary>
      <Router>
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnHover
          draggable
          theme="colored"
        />
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected Routes */}
          <Route path="/" element={<PrivateRoute><Layout><DashboardPage /></Layout></PrivateRoute>} />
          <Route path="/dashboard" element={<PrivateRoute><Layout><DashboardPage /></Layout></PrivateRoute>} />
          <Route path="/bugs" element={<PrivateRoute><Layout><BugsListPage /></Layout></PrivateRoute>} />
          <Route path="/bugs/new" element={<PrivateRoute><Layout><BugFormPage /></Layout></PrivateRoute>} />
          <Route path="/bugs/:id" element={<PrivateRoute><Layout><BugDetailPage /></Layout></PrivateRoute>} />
          <Route path="/bugs/:id/edit" element={<PrivateRoute><Layout><BugFormPage /></Layout></PrivateRoute>} />
          <Route path="/projects" element={<PrivateRoute><Layout><ProjectsListPage /></Layout></PrivateRoute>} />
          <Route path="/projects/new" element={<PrivateRoute><Layout><ProjectFormPage /></Layout></PrivateRoute>} />
          <Route path="/projects/:id" element={<PrivateRoute><Layout><ProjectDetailPage /></Layout></PrivateRoute>} />
          <Route path="/projects/:id/edit" element={<PrivateRoute><Layout><ProjectFormPage /></Layout></PrivateRoute>} />
          <Route path="/notifications" element={<PrivateRoute><Layout><NotificationsPage /></Layout></PrivateRoute>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </ErrorBoundary>
  );
}

export default App;