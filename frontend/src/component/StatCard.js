// Run: npm install react-icons

import React, { useEffect, useState } from "react";
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";

const styles = {
  card: {
    border: "1px solid #ddd",
    borderRadius: "8px",
    padding: "20px",
    width: "270px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
    position: "relative",
    fontFamily: "Arial, sans-serif",
    backgroundColor: "#fff",
    transition: "transform 0.3s ease, box-shadow 0.3s ease",
    cursor: "default",
  },
  cardHover: {
    transform: "scale(1.03)",
    boxShadow: "0 8px 20px rgba(0,0,0,0.15)",
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    fontSize: "1.2rem",
    fontWeight: "bold",
    marginBottom: "15px",
    color: "#333",
  },
  progressContainer: {
    height: "20px",
    background: "#eee",
    borderRadius: "10px",
    overflow: "hidden",
    marginBottom: "15px",
  },
  progressBar: {
    height: "100%",
    borderRadius: "10px 0 0 10px",
    width: "0%",
  },
  stats: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "0.9rem",
  },
  statItem: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    transition: "transform 0.3s ease, color 0.3s ease",
    userSelect: "none",
  },
  statIconAvailable: {
    color: "#4caf50",
    fontSize: "18px",
  },
  statIconExhausted: {
    color: "#f44336",
    fontSize: "18px",
  },
  statNumber: {
    fontWeight: "600",
    transition: "opacity 0.8s ease, transform 0.8s ease",
    display: "inline-block",
  },
};

const StatCard = ({
  title,
  IconComponent,
  iconColor = "#4caf50",
  totalCount,
  exhaustedCount,
  progressPercent,
  progressColor = "#4caf50",
  availableLabel = "Available",
  exhaustedLabel = "Exhausted",
  animationDuration = 1500, // in ms
}) => {
  const [progressWidth, setProgressWidth] = useState("0%");
  const [hover, setHover] = useState(false);
  const [animateStats, setAnimateStats] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setProgressWidth(`${progressPercent}%`);
    }, 100);

    // Animate stats numbers fade/slide in after progress bar animates
    const statsTimeout = setTimeout(() => {
      setAnimateStats(true);
    }, animationDuration + 200);

    return () => {
      clearTimeout(timeout);
      clearTimeout(statsTimeout);
    };
  }, [progressPercent, animationDuration]);

  return (
    <div
      style={{
        ...styles.card,
        ...(hover ? styles.cardHover : {}),
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      aria-label={`${title} statistics card`}
    >
      <div style={styles.header}>
        {IconComponent && <IconComponent color={iconColor} size={24} />}
        {title}
      </div>

      <div style={styles.progressContainer}>
        <div
          style={{
            ...styles.progressBar,
            width: progressWidth,
            background: progressColor,
            transition: `width ${animationDuration}ms ease-in-out`,
          }}
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          role="progressbar"
          aria-label={`${title} progress`}
        />
      </div>

      <div style={styles.stats}>
        <div
          style={{
            ...styles.statItem,
            color: animateStats ? "#4caf50" : "transparent",
            transform: animateStats ? "translateY(0)" : "translateY(10px)",
            transitionDelay: "0.2s",
          }}
          aria-label={`${availableLabel} count`}
        >
          <FaCheckCircle style={styles.statIconAvailable} />
          <span style={styles.statNumber}>
            {availableLabel}: {totalCount - exhaustedCount}
          </span>
        </div>

        <div
          style={{
            ...styles.statItem,
            color: animateStats ? "#f44336" : "transparent",
            transform: animateStats ? "translateY(0)" : "translateY(10px)",
            transitionDelay: "0.4s",
          }}
          aria-label={`${exhaustedLabel} count`}
        >
          <FaTimesCircle style={styles.statIconExhausted} />
          <span style={styles.statNumber}>
            {exhaustedLabel}: {exhaustedCount}
          </span>
        </div>
      </div>
    </div>
  );
};

export default StatCard;
