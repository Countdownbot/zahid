import React, { useState, useEffect, useRef } from "react";
import {
  LayoutDashboard,
  Sparkles,
  Calculator,
  NotebookPen,
  GraduationCap,
  Bell,
  Send,
  Plus,
  Trash2,
  Copy,
  Check,
  Menu,
  X,
  ArrowUpRight,
  RotateCcw,
} from "lucide-react";

function renderInline(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return <em key={idx}>{part.slice(1, -1)}</em>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={idx} className="md-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

function FormattedMessage({ text }) {
  const lines = text.split("\n");
  return (
    <div className="md-body">
      {lines.map((raw, i) => {
        const line = raw.trim();
        if (!line) return <div key={i} className="md-gap" />;
        if (line === "***" || line === "---") {
          return <hr key={i} className="md-hr" />;
        }
        if (line.startsWith("### ") || line.startsWith("## ") || line.startsWith("# ")) {
          const clean = line.replace(/^#{1,3}\s+/, "");
          return (
            <h4 key={i} className="md-h">
              {renderInline(clean)}
            </h4>
          );
        }
        if (line.startsWith("* ") || line.startsWith("- ")) {
          return (
            <div key={i} className="md-li">
              <span className="md-dot">•</span>
              <span>{renderInline(line.slice(2))}</span>
            </div>
          );
        }
        const numMatch = line.match(/^(\d+\.)\s+(.*)$/);
        if (numMatch) {
          return (
            <div key={i} className="md-li">
              <span className="md-num">{numMatch[1]}</span>
              <span>{renderInline(numMatch[2])}</span>
            </div>
          );
        }
        return (
          <p key={i} className="md-p">
            {renderInline(line)}
          </p>
        );
      })}
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState("Overview");
  const [mobileMenu, setMobileMenu] = useState(false);

  const [chat, setChat] = useState([]);
  const [question, setQuestion] = useState("");
  const [sending, setSending] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState(null);
  const chatEnd = useRef(null);

  const [subjects, setSubjects] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cm_subjects")) || [
        { id: 1, name: "Political Science", held: 24, attended: 20 },
        { id: 2, name: "Sociology", held: 20, attended: 16 },
      ];
    } catch {
      return [];
    }
  });
  const [subject, setSubject] = useState("");
  const [held, setHeld] = useState("");
  const [attended, setAttended] = useState("");

  const [notes, setNotes] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cm_notes")) || [
        {
          id: 1,
          title: "Fundamental Rights (Articles 12–35)",
          body: "Right to Equality, Freedom, Against Exploitation, Freedom of Religion, Cultural & Educational Rights, Constitutional Remedies.",
          date: "Saved note",
        },
      ];
    } catch {
      return [];
    }
  });
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");

  const [tasks, setTasks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cm_tasks")) || [
        { id: 1, text: "Revise Unit 1 Comparative Public Administration", done: false },
        { id: 2, text: "Practice 10 MCQs on Indian Constitution", done: true },
      ];
    } catch {
      return [];
    }
  });
  const [taskInput, setTaskInput] = useState("");

  const [notices, setNotices] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cm_notices")) || [
        {
          id: 1,
          title: "Internal Assessment & Assignment Submission",
          detail: "Submit typed or handwritten unit summaries before Friday 4:00 PM.",
          tag: "Academic",
          date: "Pinned",
        },
      ];
    } catch {
      return [];
    }
  });
  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeDetail, setNoticeDetail] = useState("");

  useEffect(() => {
    localStorage.setItem("cm_subjects", JSON.stringify(subjects));
  }, [subjects]);

  useEffect(() => {
    localStorage.setItem("cm_notes", JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem("cm_tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("cm_notices", JSON.stringify(notices));
  }, [notices]);

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [chat, sending]);

  async function askAI(e, customPrompt) {
    if (e) e.preventDefault();
    const text = (customPrompt ?? question).trim();
    if (!text || sending) return;

    const next = [...chat, { role: "you", text }];
    setChat(next);
    if (!customPrompt) setQuestion("");
    setSending(true);

    try {
      const messages = next
        .filter((m) => !m.error)
        .map((m) => ({
          role: m.role === "you" ? "user" : "assistant",
          content: m.text,
        }));
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.reply) {
        throw new Error(data.error || "Could not get an answer. Please try again.");
      }
      setChat((c) => [...c, { role: "mate", text: data.reply }]);
    } catch (err) {
      setChat((c) => [...c, { role: "mate", text: err.message, error: true }]);
    } finally {
      setSending(false);
    }
  }

  function copyReply(text, idx) {
    navigator.clipboard?.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1800);
  }

  function addSubject(e) {
    e.preventDefault();
    const totalClasses = Number(held);
    const attendedClasses = Number(attended);
    if (
      !subject.trim() ||
      !Number.isFinite(totalClasses) ||
      !Number.isFinite(attendedClasses) ||
      totalClasses <= 0 ||
      attendedClasses < 0 ||
      attendedClasses > totalClasses
    ) {
      return;
    }
    setSubjects([
      ...subjects,
      { id: Date.now(), name: subject.trim(), held: totalClasses, attended: attendedClasses },
    ]);
    setSubject("");
    setHeld("");
    setAttended("");
  }

  function addNote(e) {
    e.preventDefault();
    if (!noteTitle.trim() || !noteBody.trim()) return;
    setNotes([
      {
        id: Date.now(),
        title: noteTitle.trim(),
        body: noteBody.trim(),
        date: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      },
      ...notes,
    ]);
    setNoteTitle("");
    setNoteBody("");
  }

  function addTask(e) {
    e.preventDefault();
    if (!taskInput.trim()) return;
    setTasks([{ id: Date.now(), text: taskInput.trim(), done: false }, ...tasks]);
    setTaskInput("");
  }

  function addNotice(e) {
    e.preventDefault();
    if (!noticeTitle.trim() || !noticeDetail.trim()) return;
    setNotices([
      {
        id: Date.now(),
        title: noticeTitle.trim(),
        detail: noticeDetail.trim(),
        tag: "Update",
        date: "Just now",
      },
      ...notices,
    ]);
    setNoticeTitle("");
    setNoticeDetail("");
  }

  const nav = [
    ["Overview", LayoutDashboard],
    ["AI Study Assistant", Sparkles],
    ["Attendance", Calculator],
    ["My Notes", NotebookPen],
    ["Exam Prep", GraduationCap],
    ["Campus Notices", Bell],
  ];

  function navigate(name) {
    setPage(name);
    setMobileMenu(false);
  }

  const starterPrompts = [
    "Explain fundamental rights simply",
    "Help me make a 7-day revision plan",
    "Create 5 practice questions on democracy",
  ];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "open" : ""}`}>
        <div className="sidebar-top">
          <div className="brand">
            <div className="brand-mark">
              <GraduationCap size={20} />
            </div>
            <div>
              <b>CampusMate</b>
              <small>AI Study Workspace</small>
            </div>
          </div>
          <button className="close-sidebar" onClick={() => setMobileMenu(false)} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="workspace-label">WORKSPACE</div>
        <nav className="nav-list">
          {nav.map(([name, Icon]) => (
            <button
              key={name}
              className={`nav-item ${page === name ? "active" : ""}`}
              onClick={() => navigate(name)}
            >
              <Icon size={18} />
              <span>{name}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-badge">
              <Sparkles size={15} />
              <span>Gemini AI Active</span>
            </div>
            <p>Ask doubts, generate summaries, and organize semester prep in one place.</p>
          </div>
        </div>
      </aside>

      {mobileMenu && (
        <button className="scrim" onClick={() => setMobileMenu(false)} aria-label="Close menu" />
      )}

      <main className="main">
        <header className="topbar">
          <div className="topbar-left">
            <button className="menu-button" onClick={() => setMobileMenu(true)} aria-label="Menu">
              <Menu size={20} />
            </button>
            <div className="breadcrumb">
              <span className="muted">Workspace</span>
              <span className="sep">›</span>
              <strong>{page}</strong>
            </div>
          </div>

          <div className="topbar-right">
            <span className="status-pill">
              <span className="pulse-dot" />
              Live AI
            </span>
          </div>
        </header>

        <div className="content">
          {page === "Overview" && (
            <>
              <section className="hero-banner">
                <span className="eyebrow">YOUR STUDENT WORKSPACE</span>
                <h1>Make every study session count.</h1>
                <p>
                  Instant AI explanations, attendance tracking, organized notes, and exam checklists
                  built for university students.
                </p>
                <div className="hero-actions">
                  <button className="btn-primary" onClick={() => navigate("AI Study Assistant")}>
                    <Sparkles size={16} />
                    Open AI Assistant
                  </button>
                  <button className="btn-secondary" onClick={() => navigate("Attendance")}>
                    Check Attendance
                  </button>
                </div>
              </section>

              <div className="section-heading">
                <h2>Quick Tools</h2>
                <span>Jump directly into any module</span>
              </div>

              <div className="feature-grid">
                <button className="feature-card" onClick={() => navigate("AI Study Assistant")}>
                  <div className="feature-icon indigo">
                    <Sparkles size={20} />
                  </div>
                  <h3>AI Study Assistant</h3>
                  <p>Get clear answers, topic summaries, and practice MCQs in English or Hindi.</p>
                </button>

                <button className="feature-card" onClick={() => navigate("Attendance")}>
                  <div className="feature-icon emerald">
                    <Calculator size={20} />
                  </div>
                  <h3>Attendance Tracker</h3>
                  <p>Track subject-wise percentages and stay safely above the 75% requirement.</p>
                </button>

                <button className="feature-card" onClick={() => navigate("My Notes")}>
                  <div className="feature-icon amber">
                    <NotebookPen size={20} />
                  </div>
                  <h3>My Notes</h3>
                  <p>Save clean revision notes and key definitions directly in your browser.</p>
                </button>

                <button className="feature-card" onClick={() => navigate("Exam Prep")}>
                  <div className="feature-icon rose">
                    <GraduationCap size={20} />
                  </div>
                  <h3>Exam Preparation</h3>
                  <p>Manage syllabus milestones and daily revision tasks before exams.</p>
                </button>
              </div>
            </>
          )}

          {page === "AI Study Assistant" && (
            <section className="chat-shell">
              <div className="chat-header">
                <div className="chat-title-wrap">
                  <div className="ai-avatar">
                    <Sparkles size={18} />
                  </div>
                  <div>
                    <h3>CampusMate Study AI</h3>
                    <span className="ai-sub">
                      <span className="green-dot" /> Online · Powered by Gemini AI
                    </span>
                  </div>
                </div>
                {chat.length > 0 && (
                  <button className="icon-btn" onClick={() => setChat([])} title="Clear chat">
                    <RotateCcw size={15} />
                    <span>Clear</span>
                  </button>
                )}
              </div>

              <div className="chat-messages">
                {chat.length === 0 ? (
                  <div className="chat-empty">
                    <div className="empty-badge">
                      <Sparkles size={26} />
                    </div>
                    <h2>What are you studying today?</h2>
                    <p>Ask any syllabus question, request bullet notes, or practice MCQs.</p>
                    <div className="prompt-list">
                      {starterPrompts.map((p) => (
                        <button
                          key={p}
                          className="prompt-chip"
                          onClick={() => askAI(null, p)}
                        >
                          <span>{p}</span>
                          <ArrowUpRight size={16} />
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  chat.map((m, idx) => (
                    <div key={idx} className={`msg-row ${m.role === "you" ? "user" : "assistant"}`}>
                      <div className={`msg-bubble ${m.error ? "error" : ""}`}>
                        {m.role === "you" ? (
                          <p className="user-text">{m.text}</p>
                        ) : (
                          <>
                            <FormattedMessage text={m.text} />
                            {!m.error && (
                              <div className="msg-actions">
                                <button
                                  className="copy-btn"
                                  onClick={() => copyReply(m.text, idx)}
                                >
                                  {copiedIdx === idx ? (
                                    <>
                                      <Check size={13} /> Copied
                                    </>
                                  ) : (
                                    <>
                                      <Copy size={13} /> Copy
                                    </>
                                  )}
                                </button>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  ))
                )}

                {sending && (
                  <div className="msg-row assistant">
                    <div className="msg-bubble typing">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                )}
                <div ref={chatEnd} />
              </div>

              <form className="chat-input-bar" onSubmit={askAI}>
                <input
                  type="text"
                  placeholder="Ask a study question..."
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                />
                <button type="submit" disabled={sending || !question.trim()}>
                  <span>Send</span>
                  <Send size={15} />
                </button>
              </form>
              <p className="chat-footnote">
                Powered by Gemini AI · Always verify key dates and definitions with your syllabus.
              </p>
            </section>
          )}

          {page ===
              
