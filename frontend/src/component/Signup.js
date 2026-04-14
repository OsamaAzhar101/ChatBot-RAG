import React, { useState } from "react";
import "../style/Signup.css";
import logo from "../logo.png";

const API_BASE = process.env.REACT_APP_API_BASE_URL;

export default function Signup() {
  const [form, setForm] = useState({
    firstname: "",
    lastname: "",
    email: "",
    password: "",
  });
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);

    try {
      const res = await fetch(`/api/v1/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      let data;
      try {
        data = await res.json();
      } catch {
        throw new Error("Server response is not in expected format.");
      }

      if (!res.ok) {
        const errorText = data?.message || `Registration failed: HTTP ${res.status}`;
        throw new Error(errorText);
      }

      // if (!data.accessToken || !data.refreshToken) {
      //   throw new Error("Registration succeeded, but tokens were not returned.");
      // }

      // Success
      localStorage.setItem("access_token", data.accessToken);
      localStorage.setItem("refresh_token", data.refreshToken);
      setMessage({ type: "success", text: "Registration successful!" });

      setForm({ firstname: "", lastname: "", email: "", password: "" });

      setTimeout(() => {
        window.location.href = "/login";
      }, 1000);
    } catch (err) {
      if (err.name === "TypeError" && err.message.includes("fetch")) {
        setMessage({
          type: "error",
          text: "Unable to reach the server. Please check your internet connection or try again later.",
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
      <h2 className="title">👨‍💼 GuavaGPT</h2>
      <h3 className="sign-text">
        Create your own GuavaGPT Account to access smart tools for e-invoice, Inventory, HRDC, and more
      </h3>
      <div className="auth-container">
        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label htmlFor="firstname" className="form-label">First Name</label>
            <input
              type="text"
              id="firstname"
              name="firstname"
              placeholder="First Name"
              value={form.firstname}
              onChange={handleChange}
              required
              className="input-field"
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="lastname" className="form-label">Last Name</label>
            <input
              type="text"
              id="lastname"
              name="lastname"
              placeholder="Last Name"
              value={form.lastname}
              onChange={handleChange}
              required
              className="input-field"
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="email" className="form-label">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
              required
              className="input-field"
              disabled={loading}
            />
          </div>
          <div className="form-group">
            <label htmlFor="password" className="form-label">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              required
              className="input-field"
              disabled={loading}
            />
          </div>
          <button type="submit" className="submit-button" disabled={loading}>
            {loading ? "Signing up..." : "Sign Up"}
          </button>
        </form>

        {message && (
          <div className={`message ${message.type === "error" ? "error" : "success"}`}>
            {message.text}
          </div>
        )}

        <div className="login-link">
          Already have an account? <a href="/login">Log in</a>
        </div>
      </div>
    </div>
  );
}
