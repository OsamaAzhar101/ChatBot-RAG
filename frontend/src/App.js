// src/App.js
import React, { useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { AnimatePresence } from "framer-motion";

import Signup from "./component/Signup";
import Login from "./component/Login";
import ChangePassword from "./component/ChangePassword";
import GuavaGPT from "./component/GuavaGPT";
import PageWrapper from "./component/PageWrapper";
import AdminDashboard from "./component/AdminDashboard";
import ModernDashboard from "./component/AdminDashboard";
import UserManagement from "./component/UserManagement";

// 🔒 PrivateRoute wrapper
function PrivateRoute({ children }) {
  const token = localStorage.getItem("access_token");
  return token ? children : <Navigate to="/login" replace />;
}

// 🚀 Title updater + Routes
function AnimatedRoutes() {
  const location = useLocation();

  useEffect(() => {
    const path = location.pathname;
    let title = "GuavaGPT";

    switch (path) {
      case "/":
      case "/login":
        title = "Login | GuavaGPT";
        break;
      case "/signup":
        title = "Signup | GuavaGPT";
        break;
      case "/guavaGPT":
        title = "Chatbot | GuavaGPT";
        break;
      case "/admin":
        title = "Admin Dashboard | GuavaGPT";
        break;
      case "/user":
        title = "User Management | GuavaGPT";
        break;
      case "/change-password":
        title = "Change Password | GuavaGPT";
        break;
      default:
        title = "GuavaGPT";
    }

    document.title = title;
  }, [location.pathname]);

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Public Routes */}
        <Route
          path="/"
          element={
            <PageWrapper>
              <Login />
            </PageWrapper>
          }
        />
        <Route
          path="/admin"
          element={
            <PageWrapper>
              <ModernDashboard />
            </PageWrapper>
          }
        />
        <Route
          path="/login"
          element={
            <PageWrapper>
              <Login />
            </PageWrapper>
          }
        />
        <Route
          path="/signup"
          element={
            <PageWrapper>
              <Signup />
            </PageWrapper>
          }
        />

        {/* Protected Routes */}
        <Route
          path="/guavaGPT"
          element={
            <PageWrapper>
              <GuavaGPT />
            </PageWrapper>
          }
        />
        <Route path="/user" element={<UserManagement />} />
        <Route
          path="/change-password"
          element={
            <PrivateRoute>
              <PageWrapper>
                <ChangePassword />
              </PageWrapper>
            </PrivateRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <Router>
      <AnimatedRoutes />
    </Router>
  );
}
