import React, { useState, useEffect, useRef } from "react";
import "../style/GuavaGPT.css";
import Header from "./Header";
import logo from "../logo.png";
import AudioRecorder from "./AudioRecorder"; // Import the AudioRecorder component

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
      const response = await fetch(
        `/api/faqs/refined-answer?prompt=${encodeURIComponent(trimmed)}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      const data = await response.text();

      animateTypingWithIndicator(data);
    } catch (err) {
      clearInterval(typingInterval.current);
      clearTimeout(typingTimeout.current);
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== "typing-indicator"),
        {
          id: Date.now(),
          text: "Something went wrong: " + err.message,
          sender: "bot",
          timestamp: new Date(),
        },
      ]);
    }
  };

  const handleAudioStop = async (recordedBlob) => {
    const accessToken = localStorage.getItem("access_token");

    try {
      const formData = new FormData();
      formData.append("audio", recordedBlob.blob);

      const response = await fetch(`/api/audio`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        body: formData,
      });

      const audioResponse = await response.text();

      setMessages((prev) => [
        ...prev,
        { id: Date.now(), text: audioResponse, sender: "bot", timestamp: new Date() },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          text: "Audio processing failed: " + err.message,
          sender: "bot",
          timestamp: new Date(),
        },
      ]);
    }
  };

  return (
    <div style={{ paddingTop: "60px" }}>
      <Header />
      <div className="main-layout">
        {/* Left Panel */}
        <div className="left-panel">
          <h3 className="logo">
            <img src={logo} alt="GuavaGPT Logo" style={{ height: "40px" }} />
            GuavaGPT
          </h3>
          <h1>Chat with the GuavaGPT Assistant</h1>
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
              <button onClick={sendMessage}>Send</button>
            </div>

            {/* Audio Recorder */}
            <AudioRecorder onStop={handleAudioStop} />
          </div>
        </div>
      </div>
    </div>
  );
}