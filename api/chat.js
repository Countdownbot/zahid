const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const PROMPT = `You are CampusMate Study AI, a friendly study helper for college students in India.
Reply in the same language the student uses (English, Hindi or Hinglish). Explain simply, step by step, keep answers short.
For practice questions, give questions first and answers after a separator.
You have no access to any university notices, attendance rules or results: never invent them, tell the student to check official sources.
If unsure, say so. If a student seems very stressed, be kind and suggest talking to someone they trust.`;
const hits = new Map();
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST." });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: "AI is not configured yet." });
  const ip = String(req.headers["x-forwarded-for"] || "x").split(",")[0];
  const now = Date.now();
  const h = hits.get(ip) || { n: 0, t: now };
  if (now - h.t > 600000) { h.n = 0; h.t = now; }
  h.n++; hits.set(ip, h);
  if (h.n > 20) return res.status(429).json({ error: "Too many questions. Please wait a few minutes." });
  let msgs = (Array.isArray(req.body?.messages) ? req.body.messages : [])
    .filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .map(m => ({ role: m.role, content: m.content.trim().slice(0, 2000) })).slice(-12);
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== "user") return res.status(400).json({ error: "Please send a question." });
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: PROMPT }] },
        contents: msgs.map(m => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
        generationConfig: { maxOutputTokens: 800 }
      })
    });
    if (!r.ok) {
      console.error("Gemini error", r.status, await r.text());
      return res.status(r.status === 429 ? 429 : 502).json({ error: r.status === 429 ? "AI is busy or free limit reached. Try again in a minute." : "The AI service had a problem. Please try again." });
    }
    const d = await r.json();
    const reply = (d.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("\n").trim();
    if (!reply) return res.status(502).json({ error: "Empty answer. Please try again." });
    return res.status(200).json({ reply });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Something went wrong. Please try again." });
  }
}
