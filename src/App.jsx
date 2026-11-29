import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen, CalendarDays, GraduationCap, LayoutDashboard, MessageCircle,
  NotebookPen, Search, Settings, Sparkles, Bell, Plus, Menu, X,
  ArrowUpRight, Calculator, FileText, ChevronRight, Clock3, Target
} from "lucide-react";

const initialNotices = [
  { title: "Welcome to CampusMate AI", detail: "Your student workspace is ready. Add your own campus notices here.", tag: "Getting started", date: "Today" },
  { title: "Exam preparation checklist", detail: "Organise your subjects and set a small revision goal for this week.", tag: "Study tip", date: "Today" }
];

function App() {
  const [page, setPage] = useState("Overview");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [subject, setSubject] = useState("");
  const [held, setHeld] = useState("");
  const [attended, setAttended] = useState("");
  const [subjects, setSubjects] = useState([]);
  const [question, setQuestion] = useState("");
  const [chat, setChat] = useState([]);
  const [sending, setSending] = useState(false);
  const chatEnd = useRef(null);
  const [notices, setNotices] = useState(initialNotices);
  const [noticeTitle, setNoticeTitle] = useState("");
  const [noticeDetail, setNoticeDetail] = useState("");

  const totalClasses = Number(held);
  const attendedClasses = Number(attended);
  const attendance = useMemo(() => totalClasses > 0 && attendedClasses >= 0 && attendedClasses <= totalClasses
    ? (attendedClasses / totalClasses) * 100 : null, [held, attended]);

  function addSubject(e) {
    e.preventDefault();
    if (!subject.trim() || !Number.isFinite(totalClasses) || !Number.isFinite(attendedClasses) ||
        totalClasses <= 0 || attendedClasses < 0 || attendedClasses > totalClasses) return;
    setSubjects([...subjects, { id: Date.now(), name: subject.trim(), held: totalClasses, attended: attendedClasses }]);
    setSubject(""); setHeld(""); setAttended("");
  }

  useEffect(() => { chatEnd.current?.scrollIntoView({ block: "end" }); }, [chat, sending]);
  async function askAI(e) {
    e.preventDefault();
    const text = question.trim();
    if (!text || sending) return;
    const next = [...chat, { role: "you", text }];
    setChat(next); setQuestion(""); setSending(true);
    try {
      const messages = next.filter(m => !m.error).map(m => ({ role: m.role === "you" ? "user" : "assistant", content: m.text }));
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.reply) throw new Error(data.error || "Could not get an answer. Please try again.");
      setChat(c => [...c, { role: "mate", text: data.reply }]);
    } catch (err) {
      setChat(c => [...c, { role: "mate", text: err.message, error: true }]);
    } finally { setSending(false); }
  }

  function addNotice(e) {
    e.preventDefault();
    if (!noticeTitle.trim() || !noticeDetail.trim()) return;
    setNotices([{ title: noticeTitle.trim(), detail: noticeDetail.trim(), tag: "Your notice", date: "Just added" }, ...notices]);
    setNoticeTitle(""); setNoticeDetail("");
  }

  const nav = [
    ["Overview", LayoutDashboard], ["AI Study Assistant", Sparkles],
    ["Attendance", Calculator], ["My Notes", NotebookPen],
    ["Exam Prep", GraduationCap], ["Campus Notices", Bell]
  ];

  function navigate(name) { setPage(name); setMobileMenu(false); }

  return <div className="app-shell">
    <aside className={`sidebar ${mobileMenu ? "open" : ""}`}>
      <div className="brand"><div className="brand-mark"><GraduationCap size={22}/></div><div><b>CampusMate</b><small>AI STUDENT SPACE</small></div><button className="close-menu" onClick={() => setMobileMenu(false)}><X/></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>{nav.map(([name, Icon]) => <button key={name} className={`nav-item ${page === name ? "active" : ""}`} onClick={() => navigate(name)}><Icon size={18}/><span>{name}</span>{name === "AI Study Assistant" && <span className="new-dot"/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><Sparkles size={18}/><b>Your campus companion</b><p>Study smarter, stay organised and make campus life easier.</p></div><div className="profile"><div className="avatar">S</div><div><b>Student account</b><small>Local demo</small></div><Settings size={17}/></div></div>
    </aside>

    {mobileMenu && <button className="scrim" onClick={() => setMobileMenu(false)} aria-label="Close menu"/>}
    <main className="main">
      <header className="topbar"><button className="menu-button" onClick={() => setMobileMenu(true)}><Menu/></button><div className="crumb">Workspace <ChevronRight size={14}/> <b>{page}</b></div><div className="top-actions"><span className="status"><i/> Demo version</span><button className="icon-button" aria-label="Notifications"><Bell size={18}/></button><div className="avatar small">S</div></div></header>
      <div className="content">
        {page === "Overview" && <><section className="welcome"><div><div className="eyebrow">YOUR STUDENT SPACE</div><h1>Make every study day <span>count.</span></h1><p>Welcome to CampusMate AI. Your tools for learning, planning and campus life—all in one place.</p><button className="primary" onClick={() => navigate("AI Study Assistant")}><Sparkles size={17}/> Explore AI Study Assistant <ArrowUpRight size={16}/></button></div><div className="welcome-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="art-icon"><GraduationCap size={68}/></div><div className="float-card card-a"><BookOpen size={17}/> Learn</div><div className="float-card card-b"><Target size={17}/> Progress</div></div></section>
          <div className="section-heading"><div><h2>Your workspace</h2><p>Pick up where you want to begin.</p></div><span className="muted-label">QUICK ACCESS</span></div>
          <div className="feature-grid">
            <Feature icon={Sparkles} title="AI Study Assistant" desc="Get help understanding topics and planning revision." onClick={() => navigate("AI Study Assistant")} tint="purple"/>
            <Feature icon={Calculator} title="Attendance Tracker" desc="Calculate subject-wise attendance percentages." onClick={() => navigate("Attendance")} tint="blue"/>
            <Feature icon={NotebookPen} title="My Notes" desc="Your notes space. Organise study material." onClick={() => navigate("My Notes")} tint="orange"/>
            <Feature icon={CalendarDays} title="Exam Preparation" desc="Plan revision and keep track of exam tasks." onClick={() => navigate("Exam Prep")} tint="green"/>
          </div>
          <div className="bottom-grid"><section className="panel"><div className="panel-head"><div><h3>Campus updates</h3><p>Notices saved in this demo</p></div><button className="text-button" onClick={() => navigate("Campus Notices")}>View all <ArrowUpRight size={14}/></button></div>{notices.slice(0,2).map((n,i)=><div className="notice-row" key={i}><div className="notice-icon"><Bell size={17}/></div><div className="notice-copy"><b>{n.title}</b><p>{n.detail}</p><small>{n.date} · {n.tag}</small></div></div>)}</section><section className="panel focus-panel"><div className="panel-head"><div><h3>Small steps matter</h3><p>A simple study reminder</p></div><div className="focus-icon"><Clock3 size={19}/></div></div><div className="focus-number">25<span> min</span></div><p className="focus-copy">Try one focused study session, then take a short break.</p><button className="secondary full" onClick={() => navigate("Exam Prep")}>Plan a study session <ChevronRight size={16}/></button></section></div>
        </>}

        {page === "Attendance" && <><PageTitle eyebrow="STAY ON TRACK" title="Attendance tracker" desc="Add a subject and calculate your current attendance. Your entries stay in this demo session only."/><div className="two-col"><section className="panel"><h3>Add subject</h3><p className="panel-sub">Enter the total classes and classes attended.</p><form className="stack-form" onSubmit={addSubject}><label>Subject name<input value={subject} onChange={e=>setSubject(e.target.value)} placeholder="e.g. Political Science" required/></label><div className="form-row"><label>Classes held<input type="number" min="1" value={held} onChange={e=>setHeld(e.target.value)} placeholder="30" required/></label><label>Classes attended<input type="number" min="0" value={attended} onChange={e=>setAttended(e.target.value)} placeholder="24" required/></label></div>{attendance !== null && <div className="live-result"><span>Current attendance</span><b>{attendance.toFixed(2)}%</b></div>}<button className="primary" type="submit"><Plus size={17}/> Add subject</button></form></section><section className="panel info-panel"><div className="focus-icon"><Calculator size={21}/></div><h3>How it is calculated</h3><div className="formula">(Classes attended ÷ Classes held) × 100</div><p className="panel-sub">Example: 24 attended out of 30 held = 80% attendance.</p><p className="fine-print">This is a calculator, not an official university attendance record. Check your institution's rules for applicable requirements.</p></section></div><section className="panel list-panel"><div className="panel-head"><div><h3>Your subjects</h3><p>{subjects.length} subject(s) added in this session</p></div></div>{subjects.length ? subjects.map(s=><div className="subject-row" key={s.id}><div><b>{s.name}</b><small>{s.attended} attended / {s.held} held</small></div><strong className={s.attended/s.held>=.75?"good":"needs"}>{(s.attended/s.held*100).toFixed(1)}%</strong></div>):<Empty icon={Calculator} text="No subjects yet. Add your first subject above."/>}</section></>}

        {page === "AI Study Assistant" && <><PageTitle eyebrow="LEARN WITH CLARITY" title="AI Study Assistant" desc="A future study companion for explanations, summaries and practice questions."/><div className="chat-panel panel"><div className="chat-head"><div className="bot-avatar"><Sparkles/></div><div><b>CampusMate Study AI</b><small><i/> Online · answers may contain mistakes</small></div></div><div className="chat-body">{chat.length===0?<div className="chat-empty"><div className="big-spark"><Sparkles size={30}/></div><h3>What are you studying today?</h3><p>Ask a question to preview the chat experience.</p><div className="suggestions">{["Explain fundamental rights simply","Help me make a revision plan","Create 5 practice questions on democracy"].map(q=><button key={q} onClick={()=>setQuestion(q)}>{q}<ArrowUpRight size={14}/></button>)}</div></div>:chat.map((m,i)=><div className={`message ${m.role}${m.error?" error":""}`} key={i}><b>{m.role==="you"?"You":"CampusMate AI"}</b><p>{m.text}</p></div>)}{sending&&<div className="message mate"><b>CampusMate AI</b><p>Thinking...</p></div>}<div ref={chatEnd}/></div><form className="chat-input" onSubmit={askAI}><input value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Ask a study question..." aria-label="Ask a study question"/><button className="primary" type="submit" disabled={sending||!question.trim()}>{sending?"Sending":"Send"} <ArrowUpRight size={16}/></button></form><p className="fine-print centered">Demo only. Do not enter personal, confidential or sensitive information.</p></div></>}

        {page === "My Notes" && <><PageTitle eyebrow="YOUR LEARNING LIBRARY" title="My notes" desc="A place for your study material. File uploads and cloud saving will come in a later phase."/><div className="empty-feature panel"><div className="empty-illustration"><FileText size={38}/></div><h3>Your notes library is coming soon</h3><p>We'll add PDF uploads, organised folders, searchable notes and AI summaries in a later version.</p><button className="secondary" onClick={()=>navigate("AI Study Assistant")}>Visit Study Assistant <ChevronRight size={16}/></button></div></>}

        {page === "Exam Prep" && <><PageTitle eyebrow="PREPARE WITH PURPOSE" title="Exam preparation" desc="Start with a clear, manageable revision plan."/><div className="feature-grid"><Feature icon={Target} title="Set a weekly goal" desc="Choose one topic to revise each day." onClick={()=>alert("Coming soon: weekly study planner.")} tint="green"/><Feature icon={BookOpen} title="Practice questions" desc="AI-generated quizzes will be added after AI setup." onClick={()=>navigate("AI Study Assistant")} tint="purple"/><Feature icon={Clock3} title="Focus sessions" desc="Use a simple 25-minute focused study session." onClick={()=>alert("Coming soon: focus timer.")} tint="blue"/></div><div className="panel tip-panel"><b>Study tip</b><p>Break a large chapter into smaller topics. After each topic, try explaining it in your own words.</p></div></>}

        {page === "Campus Notices" && <><PageTitle eyebrow="STAY INFORMED" title="Campus notices" desc="Add sample notices to preview how campus updates will look. Official notice verification will be added later."/><div className="two-col"><section className="panel"><h3>Add a notice</h3><form className="stack-form" onSubmit={addNotice}><label>Notice title<input value={noticeTitle} onChange={e=>setNoticeTitle(e.target.value)} placeholder="e.g. Internal assessment update" required/></label><label>Details<textarea value={noticeDetail} onChange={e=>setNoticeDetail(e.target.value)} placeholder="Write the notice details..." required/></label><button className="primary" type="submit"><Plus size={17}/> Add notice</button></form></section><section className="panel info-panel"><div className="focus-icon"><Bell size={21}/></div><h3>Reliable campus updates</h3><p className="panel-sub">In a future release, notices can be organised by university, department, semester and date. We'll show source and publication date so students can verify information.</p></section></div><section className="panel list-panel"><div className="panel-head"><div><h3>Recent notices</h3><p>{notices.length} notice(s)</p></div></div>{notices.map((n,i)=><div className="notice-row" key={i}><div className="notice-icon"><Bell size={17}/></div><div className="notice-copy"><b>{n.title}</b><p>{n.detail}</p><small>{n.date} · {n.tag}</small></div></div>)}</section></>}
        <footer>CampusMate AI <span>·</span> Early prototype <span>·</span> Built for students</footer>
      </div>
    </main>
  </div>;
}

function Feature({icon:Icon,title,desc,onClick,tint}) {
  return <button className="feature-card" onClick={onClick}><div className={`feature-icon ${tint}`}><Icon size={21}/></div><div className="feature-copy"><b>{title}</b><p>{desc}</p></div><ArrowUpRight className="feature-arrow" size={17}/></button>;
}
function PageTitle({eyebrow,title,desc}) { return <section className="page-title"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></section>; }
function Empty({icon:Icon,text}) { return <div className="empty-state"><Icon size={25}/><p>{text}</p></div>; }

export default App;