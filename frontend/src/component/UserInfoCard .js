import React, { useEffect, useState } from "react";
import { FaUserFriends, FaChartLine } from "react-icons/fa";

const API_BASE = process.env.REACT_APP_API_BASE_URL;

const cardStyles = {
  container: {
    borderRadius: "16px",
    padding: "12px 24px",
    width: "300px",
    background: "linear-gradient(145deg, #f0f0f0, #ffffff)",
    boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
    fontFamily: "Segoe UI, sans-serif",
    transition: "transform 0.3s ease, box-shadow 0.3s ease",
    border: "1px solid #d3d3d3",
  },
  hover: {
    transform: "scale(1.02)",
    boxShadow: "0 8px 25px rgba(0,0,0,0.15)",
  },
  header: {
    fontSize: "1.5rem",
    fontWeight: 600,
    marginBottom: "16px",
    color: "#222",
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  stats: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    marginTop: "10px",
  },
  statItem: {
    backgroundColor: "#fff",
    borderRadius: "12px",
    padding: "12px 16px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    boxShadow: "0 2px 6px rgba(0,0,0,0.06)",
    transition: "all 0.3s ease",
  },
  iconBox: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#e0e7ff",
    color: "#3f51b5",
    fontSize: "18px",
  },
  textBox: {
    display: "flex",
    flexDirection: "column",
  },
  label: {
    fontSize: "0.9rem",
    color: "#666",
  },
  number: {
    fontSize: "1.2rem",
    fontWeight: 700,
    color: "#333",
  },
};

const UserInfoCard = () => {
  const [hover, setHover] = useState(false);
  const [totalUsers, setTotalUsers] = useState(0);
  const [sessionsPerDay, setSessionsPerDay] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (!token) return;

    const headers = {
      Authorization: `Bearer ${token}`,
    };

    const fetchTotalUsers = async () => {
      try {
        const res = await fetch(`/api/v1/users/total`, { headers });
        const data = await res.json();
        setTotalUsers(data);
      } catch (error) {
        console.error("Error fetching total users:", error);
      }
    };

    const fetchSessions = async () => {
      try {
        const res = await fetch(`/api/v1/users/sessions`, { headers });
        const data = await res.json();
        setSessionsPerDay(data);
      } catch (error) {
        console.error("Error fetching sessions:", error);
      }
    };

    fetchTotalUsers();
    fetchSessions();
  }, []);

  return (
    <div
      style={{
        ...cardStyles.container,
        ...(hover ? cardStyles.hover : {}),
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      aria-label="User statistics card"
    >
      <div style={cardStyles.header}>
        <FaUserFriends style={{ color: "#3f51b5" }} />
        User Analytics
      </div>

      <div style={cardStyles.stats}>
        <div style={cardStyles.statItem}>
          <div style={{ ...cardStyles.iconBox, backgroundColor: "#e0f7fa", color: "#0097a7" }}>
            <FaUserFriends />
          </div>
          <div style={cardStyles.textBox}>
            <span style={cardStyles.label}>Total Users</span>
            <span style={cardStyles.number}>{totalUsers}</span>
          </div>
        </div>

        <div style={cardStyles.statItem}>
          <div style={{ ...cardStyles.iconBox, backgroundColor: "#fff3e0", color: "#fb8c00" }}>
            <FaChartLine />
          </div>
          <div style={cardStyles.textBox}>
            <span style={cardStyles.label}>Sessions per Day</span>
            <span style={cardStyles.number}>{sessionsPerDay}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserInfoCard;
