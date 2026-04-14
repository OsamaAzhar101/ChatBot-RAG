import React, { useState } from "react";
import { FaKey, FaTimesCircle } from "react-icons/fa";

const cardStyles ={
  container: {
    borderRadius: "16px",
  padding: "12px 24px", 
  width: "300px",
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
    backgroundColor: "#ede7f6",
    color: "#673ab7",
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


const ApiKeyUsageCard = ({
  totalKeys = 0,
  exhaustedKeys = 0,
}) => {
  const [hover, setHover] = useState(false);

  const availableKeys = totalKeys - exhaustedKeys;
  const usedPercentage = totalKeys > 0 ? Math.round((exhaustedKeys / totalKeys) * 100) : 58;

  return (
    <div
      style={{
        ...cardStyles.container,
        ...(hover ? cardStyles.hover : {}),
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      aria-label="API Key usage statistics card"
    >
      <div style={cardStyles.header}>
        <FaKey style={{ color: "#4caf50" }} />
        API Key Usage
      </div>

      <div style={cardStyles.stats}>
        <div style={cardStyles.statItem}>
          <div style={{ ...cardStyles.iconBox, backgroundColor: "#e8f5e9", color: "#4caf50" }}>
            <FaKey />
          </div>
          <div style={cardStyles.textBox}>
            <span style={cardStyles.label}>Available Keys</span>
            <span style={cardStyles.number}>{availableKeys}</span>
          </div>
        </div>

        <div style={cardStyles.statItem}>
          <div style={{ ...cardStyles.iconBox, backgroundColor: "#ffebee", color: "#f44336" }}>
            <FaTimesCircle />
          </div>
          <div style={cardStyles.textBox}>
            <span style={cardStyles.label}>Exhausted Keys</span>
            <span style={cardStyles.number}>{exhaustedKeys}</span>
          </div>
        </div>
      </div>

     
    </div>
  );
};

export default ApiKeyUsageCard;
