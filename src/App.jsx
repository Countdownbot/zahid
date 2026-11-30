
import React, { useState, useEffect, useRef } from "react";

function formatInline(text) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={i}>{part.slice(2, -2)}</strong>
    ) : (
      part
    )
  );
}

function CleanReply({ text }) {
  return (
    <div className="ai-text">
      {text.split("\n").map((raw, i) => {
        const line = raw.trim();
        if (!line) return <div key={i} className="gap" />;
        if (line === "***" || line === "---") return <hr key={i} className="divider" />;
        if (line.startsWith("### ") || line.startsWith("## ") || line.startsWith("# ")) {
          return <h4 key={i}>{formatInline(line.replace(/^#{1,3}\s+/, ""))}</h4>;
        }
        if (line.startsWith("* ") || line.startsWith("- ")) {
          return (
            <div key={i} className="bullet">
              <span>•</span>
              <span>{formatInline(line.slice(2))}</span>
            </div>
          );
        }
        return <p key={i}>{formatInline(line)}</p>;
      })}
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState("AI Chat");
  const [chat, setChat] = useState([]);
  const [question, setQuestion] = useState("");
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(null);
  const endRef = useRef(null);

  const [subjects, setSubjects] = useState([
    { id: 1, name: "Political Science", held: 24, attended: 20 },
    { id: 2, name: "Sociology", held: 20, attended: 16 },
  ]);
  const [subName, setSubName] = useState("");
  const [held, setHeld] = useState("");
  const [attended, setAttended] = useState("");

  const [notes, setNotes] = useState([
    { id: 1, title: "Fundamental Rights", body: "Articles 12–35 of the Indian Constitution guarantee six fundamental rights." },
  ]);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat, sending]);

  async function askAI(e, preset) {
    if (e) e.preventDefault();
    const text = (preset || question).trim();
    if (!text || sending) return;
    const next = [...chat, { role: "you", text }];
    setChat(next);
    if (!preset) setQuestion("");
    setSending(true);
    try {
      const messages = next
        .filter((m) => !m.error)
        .map((m) => ({ role: m.role === "you" ? "user" : "assistant", content: m.text }));
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.reply) throw new Error(data.error || "Could not get an answer.");
      setChat((c) => [...c, { role: "ai", text: data.reply }]);
    } catch (err) {
      setChat((c) => [...c, { role: "ai", text: err.message, error: true }]);
    } finally {
      setSending(false);
    }
  }

  function addSubject(e) {
    e.preventDefault();
    const h = Number(held);
    const a = Number(attended);
    if (!subName.trim() || h <= 0 || a < 0 || a > h) return;
    setSubjects([...subjects, { id: Date.now(), name: subName.trim(), held: h, attended: a }]);
    setSubName("");
    setHeld("");
    setAttended("");
  }

  function addNote(e) {
    e.preventDefault();
    if (!noteTitle.trim() || !noteBody.trim()) return;
    setNotes([{ id: Date.now(), title: noteTitle.trim(), body: noteBody.trim() }, ...notes]);
    setNoteTitle("");
    setNoteBody("");
  }

  return (
    <div className="wrap">
      <header className="topbar">
        <div>
          <strong>CampusMate AI</strong>
          <small>Smart Study Companion</small>
        </div>
        <span className="live-badge">● Live AI</span>
      </header>

      <nav className="tabs">
        {["AI Chat", "Attendance", "My Notes"].map((t) => (
          <button key={t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </nav>

      {tab === "AI Chat" && (
        <section className="card">
          <div className="card-head">
            <span>CampusMate Study AI</span>
            {chat.length > 0 && (
              <button className="mini-btn" onClick={() => setChat([])}>Clear</button>
            )}
          </div>

          <div className="chat-box">
            {chat.length === 0 ? (
              <div className="empty">
                <h3>What are you studying today?</h3>
                <p>Ask any topic, get clean notes, or practice exam questions.</p>
                {[
                  "Explain fundamental rights simply",
                  "Help me make a revision plan",
                  "Create 5 practice questions on democracy",
                ].map((q) => (
                  <button key={q} className="chip" onClick={() => askAI(null, q)}>
                    {q} ↗
                  </button>
                ))}
              </div>
            ) : (
              chat.map((m, i) => (
                <div key={i} className={`msg ${m.role}`}>
                  <div className={`bubble ${m.error ? "err" : ""}`}>
                    {m.role === "you" ? m.text : <CleanReply text={m.text} />}
                    {m.role === "ai" && !m.error && (
                      <button
                        className="copy"
                        onClick={() => {
                          navigator.clipboard?.writeText(m.text);
                          setCopied(i);
                          setTimeout(() => setCopied(null), 1500);
                        }}
                      >
                        {copied === i ? "✓ Copied" : "Copy"}
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
            {sending && <div className="msg ai"><div className="bubble">Thinking...</div></div>}
            <div ref={endRef} />
          </div>

          <form className="ask-bar" onSubmit={askAI}>
            <input
              placeholder="Ask a study question..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
            <button type="submit" disabled={sending || !question.trim()}>Send</button>
          </form>
        </section>
      )}

      {tab === "Attendance" && (
        <section className="card">
          <h3>Attendance Tracker</h3>
          <form className="form-row" onSubmit={addSubject}>
            <input placeholder="Subject" value={subName} onChange={(e) => setSubName(e.target.value)} required />
            <input type="number" placeholder="Held" value={held} onChange={(e) => setHeld(e.target.value)} min="1" required />
            <input type="number" placeholder="Attended" value={attended} onChange={(e) => setAttended(e.target.value)} min="0" required />
            <button type="submit">Add</button>
          </form>
          {subjects.map((s) => {
            const pct = Math.round((s.attended / s.held) * 100);
            return (
              <div key={s.id} className="item">
                <div>
                  <strong>{s.name}</strong>
                  <p>{s.attended}/{s.held} classes · <b style={{ color: pct >= 75 ? "#059669" : "#d97706" }}>{pct}%</b></p>
                </div>
                <button className="del" onClick={() => setSubjects(subjects.filter((x) => x.id !== s.id))}>✕</button>
              </div>
            );
          })}
        </section>
      )}

      {tab === "My Notes" && (
        <section className="card">
          <h3>My Study Notes</h3>
          <form className="form-col" onSubmit={addNote}>
            <input placeholder="Topic title" value={noteTitle} onChange={(e) => setNoteTitle(e.target.value)} required />
            <textarea rows="3" placeholder="Write key points..." value={noteBody} onChange={(e) => setNoteBody(e.target.value)} required />
            <button type="submit">Save Note</button>
          </form>
          {notes.map((n) => (
            <div key={n.id} className="item">
              <div>
                <strong>{n.title}</strong>
                <p>{n.body}</p>
              </div>
              <button className="del" onClick={() => setNotes(notes.filter((x) => x.id !== n.id))}>✕</button>
            </div>
          ))}
        </section>
      )}

      <footer className="foot">CampusMate AI · Built for Students</footer>
    </div>
  );
                        }
