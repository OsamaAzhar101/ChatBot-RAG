import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../style/Signup.css"; // Reusing signup/login styles
import logo from "../logo.png"; // ✅ Importing the new logo image

const API_BASE = process.env.REACT_APP_API_BASE_URL;
// API_BASE = "localhost:8080/api/v1/users";
// const API_BASE = "http://localhost:8080/api/v1";

export default function ChangePassword() {
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmationPassword: "",
  });
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);

    try {
      const res = await fetch(`/api/v1/users`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("access_token")}`,
        },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const errorData = await res.text();
        throw new Error(errorData || "Failed to change password");
      }

      setMessage({ type: "success", text: "Password changed successfully. Redirecting to login..." });

      setTimeout(() => {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("username");
        navigate("/login");
      }, 2000);
    } catch (err) {
      setMessage({
        type: "error",
        text: err.message.includes("401")
          ? "Session expired. Please log in again."
          : err.message || "Something went wrong.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">
 <h3 className="logo">
        <img src={logo} alt="GuavaGPT Logo" style={{ height: "40px" }} />

      </h3> 
            <h2 className="title">Change Password</h2>
      <div className="auth-container">
        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label htmlFor="currentPassword" className="form-label">Current Password</label>
            <input
              type="password"
              id="currentPassword"
              name="currentPassword"
              placeholder="Current Password"
              value={form.currentPassword}
              onChange={handleChange}
              required
              className="input-field"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="newPassword" className="form-label">New Password</label>
            <input
              type="password"
              id="newPassword"
              name="newPassword"
              placeholder="New Password"
              value={form.newPassword}
              onChange={handleChange}
              required
              className="input-field"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirmationPassword" className="form-label">Confirm New Password</label>
            <input
              type="password"
              id="confirmationPassword"
              name="confirmationPassword"
              placeholder="Confirm New Password"
              value={form.confirmationPassword}
              onChange={handleChange}
              required
              className="input-field"
              disabled={loading}
            />
          </div>

          <button type="submit" className="submit-button" disabled={loading}>
            {loading ? "Changing..." : "Change Password"}
          </button>
        </form>

        {message && (
          <div className={`message ${message.type}`}>
            {message.text}
          </div>
        )}

        <div className="login-link">
          Want to go back? <a href="/welcome">Return Home</a>
        </div>
      </div>
    </div>
  );
}
