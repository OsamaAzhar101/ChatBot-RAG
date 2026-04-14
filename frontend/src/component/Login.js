import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../style/Signup.css";
import logo from "../logo.png";

const API_BASE = process.env.REACT_APP_API_BASE_URL;

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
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
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000); // 8s timeout

      const res = await fetch(`/api/v1/auth/authenticate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        const errorMsg =
          errorData?.message ||
          "Login failed. Please check your credentials and try again.";
        throw new Error(errorMsg);
      }

      const data = await res.json();

      if (!data.access_token || !data.refresh_token) {
        throw new Error("Login successful but tokens are missing.");
      }

      localStorage.setItem("access_token", data.access_token);
      localStorage.setItem("refresh_token", data.refresh_token);
      localStorage.setItem("user_name", data.user_name);
      localStorage.setItem("user_role", data.user_role);

      setForm({ email: "", password: "" });
      navigate("/guavaGPT");
    } catch (err) {
      if (err.name === "AbortError") {
        setMessage({
          type: "error",
          text: "Request timed out. Please check your internet connection or try again later.",
        });
      } else if (err.message.includes("Failed to fetch")) {
        setMessage({
          type: "error",
          text: "Unable to reach the server. Please make sure the API is available.",
        });
      } else {
        setMessage({
          type: "error",
          text: err.message || "Something went wrong. Please try again.",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      <h3 className="logo">
        <img src={logo} alt="GuavaGPT Logo" style={{ height: "40px" }} />
      </h3>
      <h2 className="title">
        👋 Welcome to GuavaGPT, your business assistant AI!
      </h2>
      <h3 className="login-text">
        🧾 <strong>e-Invoice</strong> | 📦 <strong>Inventory</strong> | 🎓{" "}
        <strong>HRDC Courses</strong> | 📈 <strong>SOPs</strong> | 🏭{" "}
        <strong>IIoT</strong> | 🖥️ <strong>System</strong> | ⚙️{" "}
        <strong>ERP</strong> | 🛠️ <strong>MRP</strong>
      </h3>

      <div className="auth-container">
        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              required
              className="input-field"
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="password" className="form-label">
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              placeholder="Your password"
              value={form.password}
              onChange={handleChange}
              required
              className="input-field"
              disabled={loading}
            />
          </div>
          <button type="submit" className="submit-button" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        {message && (
          <div className={`message ${message.type}`}>{message.text}</div>
        )}

        <div className="login-link">
          Don’t have an account? <a href="/signup">Sign up</a>
        </div>
      </div>
    </div>
  );
}
