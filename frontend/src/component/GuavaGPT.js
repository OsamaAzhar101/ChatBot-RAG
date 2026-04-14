import React, { useState, useEffect, useRef } from "react";
import "../style/GuavaGPT.css";
import Header from "./Header";
import logo from "../logo.png";
import axiosInstance from "./axiosInstance";

const API_BASE = process.env.REACT_APP_API_BASE_URL;

export default function GuavaGPT() {
  const botName = localStorage.getItem("user_name") || "";
  const [messages, setMessages] = useState([
    {
      id: 0,
      text: `Hey ${botName}, How can I help you?`,
      sender: "bot",
      timestamp: new Date(),
    },
  ]);

  const [inputText, setInputText] = useState("");
  const typingInterval = useRef(null);
  const typingTimeout = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    return () => {
      clearInterval(typingInterval.current);
      clearTimeout(typingTimeout.current);
    };
  }, []);

  const animateTypingWithIndicator = (fullText) => {
    const typingId = "typing-indicator";

    setMessages((prev) => [
      ...prev,
      { id: typingId, text: "Typing", sender: "bot", timestamp: new Date() },
    ]);

    let dotCount = 0;
    typingInterval.current = setInterval(() => {
      dotCount = (dotCount + 1) % 4;
      const dots = ".".repeat(dotCount);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === typingId ? { ...m, text: `Typing${dots}`, timestamp: new Date() } : m
        )
      );
    }, 40);

    typingTimeout.current = setTimeout(() => {
      clearInterval(typingInterval.current);

      setMessages((prev) =>
        prev.map((m) =>
          m.id === typingId ? { ...m, text: "", timestamp: new Date() } : m
        )
      );

      let index = 0;
      typingInterval.current = setInterval(() => {
        index++;
        setMessages((prev) =>
          prev.map((m) =>
            m.id === typingId ? { ...m, text: fullText.slice(0, index), timestamp: new Date() } : m
          )
        );
        if (index >= fullText.length) {
          clearInterval(typingInterval.current);
          setMessages((prev) =>
            prev.map((m) => (m.id === typingId ? { ...m, id: Date.now() } : m))
          );
        }
      }, 10);
    }, 7);
  };

  const sendMessage = async () => {
  const trimmed = inputText.trim();
  if (!trimmed) return;

  setMessages((prev) => [
    ...prev,
    { id: Date.now(), text: trimmed, sender: "user", timestamp: new Date() },
  ]);
  setInputText("");

  const accessToken = localStorage.getItem("access_token");

try {
    const response = await axiosInstance.get(
      `/api/faqs/refined-answer?prompt=${encodeURIComponent(trimmed)}`
    );

    if (response.status !== 200) {
      throw new Error(`Server responded with status ${response.status}`);
    }

    const data = response.data;

    if (!data || data.trim().length === 0) {
      throw new Error("Empty response from server");
    }

    animateTypingWithIndicator(data);
  } catch (err) {
    clearInterval(typingInterval.current);
    clearTimeout(typingTimeout.current);

    setMessages((prev) =>
      [
        ...prev.filter((m) => m.id !== "typing-indicator"),
        {
          id: Date.now(),
          text:
            err.message.includes("status 401")
              ? "Your session has expired. Please sign in again."
              : err.message.includes("status 500")
              ? "Oops! Something went wrong on our end. Please try again later."
              : err.message.includes("Empty response")
              ? "Sorry, I couldn’t find a relevant answer. Please try rephrasing your question."
              : "Unable to reach the server. Please check your internet connection or try again later.",
          sender: "bot",
          timestamp: new Date(),
        },
      ]
    );
  }
};


  return (
    <div style={{ paddingTop: "60px" }}>
      <Header />
      <div className="main-layout">
        {/* Left Panel */}
        <div className="left-panel">
          <h3 className="logo">
            <img src={logo} alt="GuavaGPT Logo" />
            GuavaGPT
          </h3>
          <span>Get instant answers on e-Invoice, business strategy, and more.</span>
        </div>

        {/* Right Panel */}
        <div className="right-panel">
          <div className="chat-container">
            <div className="chat-box" ref={scrollRef}>
              {messages.map(({ id, text, sender, timestamp }) => (
                <div
                  key={id}
                  className={`${sender === "user" ? "fade-slide-in " : ""}${
                    sender === "bot" ? "bot-message" : "user-message"
                  }`}
                >
                  {text}
                  <div className="chat-timestamp">
                    {timestamp.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="input-container">
              <input
                type="text"
                placeholder="Type your message..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              />
              <button type="submit" onClick={sendMessage} aria-label="Send">
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
