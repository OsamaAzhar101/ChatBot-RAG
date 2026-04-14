import React from "react";
import "../style/Signup.css"; // Reuse your existing styles

export default function Welcome() {
  const firstname = localStorage.getItem("user_name") || "Guest";

  return (
    <div className="auth-layout">
      <h3 className="logo">🍍 GuavaGPT</h3>
      <h2 className="title">Welcome, {firstname} 👋</h2>
      <div className="auth-container">
        <p className="welcome-text">We're glad to have you on board at GuavaGPT.</p>
      </div>
    </div>
  );
}
