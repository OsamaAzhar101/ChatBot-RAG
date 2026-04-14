  import React, { useState, useEffect } from "react";
  import { FaQuestionCircle, FaRegCommentDots } from "react-icons/fa";

  const faqCardStyles = {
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
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;


  const FAQInfoCard = ({ totalQuestions = 0, totalAnswers = 0 }) => {
    const [hover, setHover] = useState(false);
     const[totalUnansweredQuestions, setTotalUnansweredQuestions] = useState(0);
    const [answeredQuestions, setansweredQuestions] = useState([]);
    
          
    
    useEffect(() => {
      const fetchUnansweredQuestionCount = async () => {
        const accessToken = localStorage.getItem("access_token");
        if (!accessToken) {
          console.error("No access token found");
          return;
        }
    
        try {
          const response = await fetch(`/api/questions/count?ts=${Date.now()}`, {
            method: "GET",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
          });
    
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
    
          const count = await response.json();
          console.log("Unanswered question count:", count);
          setTotalUnansweredQuestions(count);
        } catch (err) {
          console.error("Failed to fetch unanswered question count:", err);
        }
      };
    
      // Trigger fetch on mount
      fetchUnansweredQuestionCount();
    
      // Also trigger on tab visibility or window focus
      const handleVisibilityChange = () => {
        if (document.visibilityState === "visible") {
          fetchUnansweredQuestionCount();
        }
      };
    
      const handleFocus = () => {
        fetchUnansweredQuestionCount();
      };
    
      document.addEventListener("visibilitychange", handleVisibilityChange);
      window.addEventListener("focus", handleFocus);
    
      return () => {
        document.removeEventListener("visibilitychange", handleVisibilityChange);
        window.removeEventListener("focus", handleFocus);
      };
    }, []);
    
      
    useEffect(() => {
      const fetchansweredQuestion = async () => {
        const accessToken = localStorage.getItem("access_token");
        if (!accessToken) {
          console.error("No access token found");
          return;
        }
    
        try {
          const response = await fetch(`/api/v1/kb/count?ts=${Date.now()}`, {
            method: "GET",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
          });
    
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
    
          const count = await response.json();
          console.log("answered question count:", count);
    
          setansweredQuestions(count);
        } catch (err) {
          console.error("Failed to fetch answered question count:", err);
        }
      };
    
      fetchansweredQuestion();
    }, []);
    
    


    return (
      <div
        style={{
          ...faqCardStyles.container,
          ...(hover ? faqCardStyles.hover : {}),
        }}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        aria-label="FAQ statistics card"
      >
        <div style={faqCardStyles.header}>
          <FaQuestionCircle style={{ color: "#673ab7" }} />
          FAQ Summary
        </div>

        <div style={faqCardStyles.stats}>
          <div style={faqCardStyles.statItem}>
            <div style={{ ...faqCardStyles.iconBox, backgroundColor: "#ede7f6", color: "#673ab7" }}>
              <FaQuestionCircle />
            </div>
            <div style={faqCardStyles.textBox}>
              <span style={faqCardStyles.label}>Total FAQs</span>
              <span style={faqCardStyles.number}>{answeredQuestions}</span>
            </div>
          </div>

          <div style={faqCardStyles.statItem}>
            <div style={{ ...faqCardStyles.iconBox, backgroundColor: "#e8f5e9", color: "#388e3c" }}>
              <FaRegCommentDots />
            </div>
            <div style={faqCardStyles.textBox}>
              <span style={faqCardStyles.label}>Total Unanswered</span>
              <span style={faqCardStyles.number}>{totalUnansweredQuestions}</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  export default FAQInfoCard;
