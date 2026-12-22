import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import "./Inbox.css";

const CHATS = [
  {
    name: "Kiran Reddy",
    initials: "KR",
    lang: "Telugu",
    text: "మీ ప్లాన్ ధర ఎంత?",
    time: "11:42 AM",
    unread: 2,
    colors: "#128c7e,#25d366",
  },
  {
    name: "Priya Mehta",
    initials: "PM",
    lang: "English",
    text: "Can you share a demo?",
    time: "11:30 AM",
    unread: 1,
    colors: "#2970ff,#7f56d9",
  },
  {
    name: "Rahul Sharma",
    initials: "RS",
    lang: "Hindi",
    text: "क्या आप हिंदी में बात कर सकते हैं?",
    time: "10:15 AM",
    colors: "#f79009,#f04438",
  },
  {
    name: "Lakshmi Devi",
    initials: "LD",
    lang: "Telugu",
    text: "డెమో కావాలి",
    time: "9:48 AM",
    colors: "#7c5cd6,#2970ff",
  },
];

const SUGGESTIONS = [
  ["Free demo offer", "మీకు ఉచిత డెమో కావాలా?"],
  ["Language info", "మేము తెలుగు, హిందీ, ఇంగ్లీష్‌లో మద్దతు ఇస్తాము."],
  ["Ask for number", "మీ నంబర్ షేర్ చేయండి, మేము కాల్ చేస్తాము."],
];

const initialMessages = Object.fromEntries(
  CHATS.map((c) => [
    c.name,
    [{ from: "customer", text: c.text, time: c.time }],
  ]),
);
initialMessages["Kiran Reddy"].push({
  from: "ai",
  text: "నమస్కారం! 🙏 మా AI WhatsApp మార్కెటింగ్ ప్లాన్ ₹499/నెలకి ఉంటుంది. మీకు వివరాలు కావాలా?",
  time: "11:42 AM",
});

const avatarStyle = (colors) => ({
  background: `linear-gradient(135deg,${colors})`,
});

export default function Inbox() {
  const [active, setActive] = useState(CHATS[0]);
  const [messages, setMessages] = useState(initialMessages);
  const [draft, setDraft] = useState("");
  const [typingFor, setTypingFor] = useState(null);
  const boxRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);
  useEffect(() => {
    boxRef.current.scrollTop = boxRef.current.scrollHeight;
  }, [messages, typingFor, active]);

  function addMessage(chatName, text) {
    const time = new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setMessages((prev) => ({
      ...prev,
      [chatName]: [...prev[chatName], { from: "ai", text, time }],
    }));
  }

  function send() {
    if (!draft.trim()) return;
    addMessage(active.name, draft.trim());
    setDraft("");
  }

  function aiReply() {
    const chatName = active.name;
    setTypingFor(chatName);
    timerRef.current = setTimeout(() => {
      setTypingFor(null);
      addMessage(
        chatName,
        "నమస్కారం! మీకు ఉచిత డెమో కావాలా? మీ నంబర్ షేర్ చేయండి. 😊",
      );
    }, 1200);
  }

  return (
    <Layout
      pageClass="inbox-page"
      title="Inbox"
      subtitle="Manage all customer conversations with AI assistance"
      actions={
        <Link to="/dashboard" className="btn btn-outline">
          <i className="bi bi-arrow-left" /> Back
        </Link>
      }
    >
      <div className="inbox-grid">
        <div className="card">
          <div className="card-head">
            <div>
              <h3>Conversations</h3>
              <p>4 unread messages</p>
            </div>
            <button className="btn btn-outline">
              <i className="bi bi-funnel" /> Filter
            </button>
          </div>
          <div className="conv-list">
            {CHATS.map((c) => (
              <div
                key={c.name}
                className={`conv-item ${c.name === active.name ? "active" : ""}`}
                onClick={() => setActive(c)}
              >
                <div className="conv-avatar" style={avatarStyle(c.colors)}>
                  {c.initials}
                </div>
                <div className="conv-info">
                  <strong>{c.name}</strong>
                  <span>{c.text}</span>
                </div>
                <div className="conv-meta">
                  <span className="time">{c.time}</span>
                  {c.unread ? (
                    <span className="badge">{c.unread}</span>
                  ) : (
                    <span className="lang-tag">{c.lang}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="chat-header">
            <div className="conv-avatar" style={avatarStyle(active.colors)}>
              {active.initials}
            </div>
            <div>
              <strong>{active.name}</strong>
              <span>{active.lang} · Online</span>
            </div>
            <button
              className="btn btn-green"
              style={{ marginLeft: "auto" }}
              onClick={aiReply}
              disabled={typingFor !== null}
            >
              <i className="bi bi-stars" /> AI Reply
            </button>
          </div>

          <div className="chat-messages" ref={boxRef}>
            {messages[active.name].map((m, i) => (
              <div key={i} className={`msg ${m.from}`}>
                {m.text}
                <span className="time">
                  {m.time}
                  {m.from === "ai" ? " ✓✓" : ""}
                </span>
              </div>
            ))}
            {typingFor === active.name && (
              <div className="msg ai">AI is typing...</div>
            )}
          </div>

          <div className="ai-suggest">
            <h4>
              <i className="bi bi-stars" /> AI Suggested Replies
            </h4>
            <div className="suggest-chips">
              {SUGGESTIONS.map(([label, text]) => (
                <button key={label} onClick={() => setDraft(text)}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="chat-input">
            <input
              type="text"
              placeholder="Type a message..."
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
            />
            <button className="btn btn-green" onClick={send}>
              <i className="bi bi-send" /> Send
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
