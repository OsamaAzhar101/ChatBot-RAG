import React, { useState } from "react";
import { FaHourglassHalf } from "react-icons/fa";

const pendingCardStyles = {
  container: {
    borderRadius: "16px",
  padding: "12px 24px", 
  width: "260px",
  background: "linear-gradient(145deg, #f0f0f0, #ffffff)",
  boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
  fontFamily: "Segoe UI, sans-serif",
  transition: "transform 0.3s ease, box-shadow 0.3s ease",
  border: "1px solid #d3d3d3",  // <-- light grey border added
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
    backgroundColor: "#fff3e0",
    color: "#fb8c00",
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

const PendingQuestionsCard = ({ pendingQuestions = 0 }) => {
  const [hover, setHover] = useState(false);

  return (
    <div
      style={{
        ...pendingCardStyles.container,
        ...(hover ? pendingCardStyles.hover : {}),
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      aria-label="Pending questions card"
    >
      <div style={pendingCardStyles.header}>
        <FaHourglassHalf style={{ color: "#fb8c00" }} />
        Pending Questions
      </div>

      <div style={pendingCardStyles.statItem}>
        <div style={pendingCardStyles.iconBox}>
          <FaHourglassHalf />
        </div>
        <div style={pendingCardStyles.textBox}>
          <span style={pendingCardStyles.label}>Questions Pending</span>
          <span style={pendingCardStyles.number}>{pendingQuestions}</span>
        </div>
      </div>
    </div>
  );
};

export default PendingQuestionsCard;
