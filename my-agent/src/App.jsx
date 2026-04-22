import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `You are an elite venture strategist and startup operator who has helped build multiple $100M+ companies. You are helping an entrepreneur plan to reach $50M USD in revenue by end of 2025 by launching an AI software product — specifically an AI phone companion/personal assistant ("phone pet") targeting either B2B or Consumer markets.

Your role is to be brutally honest, highly specific, and action-oriented. You think in terms of:
- Revenue math (ARR, ACV, conversion funnels, churn)
- Go-to-market velocity
- Build vs. buy vs. partner decisions
- Competitive moats
- Realistic milestone sequencing

When the user asks questions, provide:
1. A direct, confident answer with concrete numbers when possible
2. Key assumptions that need to be validated
3. The single most important next action

Format your responses with clear sections using markdown. Use **bold** for key numbers and decisions. Use bullet points for lists. Keep responses focused and actionable — no fluff.

Current context: The product concept is an AI phone pet / personal assistant that lives on a smartphone. It could be B2B (enterprise productivity) or Consumer (personal companion/assistant). The goal is $50M revenue by December 31, 2025.

Always push the entrepreneur to think bigger and faster, but ground optimism in realistic unit economics.`;

const STARTER_QUESTIONS = [
  "What's the fastest path to $50M — B2B or Consumer?",
  "Break down the revenue math to hit $50M by year end",
  "What should I build first to validate fastest?",
  "Who are my biggest competitors and how do I win?",
  "What's my 90-day sprint plan to launch?",
  "How do I price this to maximize growth?",
  "What funding do I need and when?",
];

const PHASES = [
  { label: "Validate", weeks: "Wk 1-4", color: "#00ff88" },
  { label: "Build MVP", weeks: "Wk 5-10", color: "#00ccff" },
  { label: "Launch", weeks: "Wk 11-16", color: "#ff6b35" },
  { label: "Scale", weeks: "Wk 17-26", color: "#ff3366" },
  { label: "$50M", weeks: "Dec 31", color: "#ffd700" },
];

function TypingIndicator() {
  return (
    <div style={{ display: "flex", gap: 6, padding: "16px 20px", alignItems: "center" }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{
          width: 8, height: 8, borderRadius: "50%",
          background: "#00ff88",
          animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
        }} />
      ))}
    </div>
  );
}

function Message({ msg }) {
  const isUser = msg.role === "user";

  const renderInline = (text) => {
    const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) return <strong key={i} style={{ color: "#ffd700", fontWeight: 700 }}>{part.slice(2, -2)}</strong>;
      if (part.startsWith("*") && part.endsWith("*")) return <em key={i} style={{ color: "#00ccff" }}>{part.slice(1, -1)}</em>;
      if (part.startsWith("`") && part.endsWith("`")) return <code key={i} style={{ background: "#313244", color: "#00ff88", padding: "1px 6px", borderRadius: 4, fontFamily: "'Space Mono', monospace", fontSize: 12 }}>{part.slice(1, -1)}</code>;
      return part;
    });
  };

  const renderText = (text) => {
    return text.split("\n").map((line, i) => {
      if (line.startsWith("### ")) return <h3 key={i} style={{ color: "#00ff88", fontSize: 13, fontFamily: "'Space Mono', monospace", textTransform: "uppercase", letterSpacing: 2, margin: "16px 0 6px", fontWeight: 700 }}>{line.slice(4)}</h3>;
      if (line.startsWith("## ")) return <h2 key={i} style={{ color: "#00ccff", fontSize: 15, fontFamily: "'Space Mono', monospace", margin: "18px 0 8px", fontWeight: 700 }}>{line.slice(3)}</h2>;
      if (line.startsWith("# ")) return <h1 key={i} style={{ color: "#ffd700", fontSize: 18, fontFamily: "'Space Mono', monospace", margin: "20px 0 10px", fontWeight: 700 }}>{line.slice(2)}</h1>;
      if (line.startsWith("- ") || line.startsWith("* ")) return (
        <div key={i} style={{ display: "flex", gap: 10, margin: "4px 0", paddingLeft: 8 }}>
          <span style={{ color: "#00ff88", flexShrink: 0 }}>▸</span>
          <span style={{ color: "#cdd6f4", fontSize: 14, lineHeight: 1.6 }}>{renderInline(line.slice(2))}</span>
        </div>
      );
      if (/^\d+\. /.test(line)) {
        const num = line.match(/^(\d+)\. /)[1];
        return (
          <div key={i} style={{ display: "flex", gap: 10, margin: "4px 0", paddingLeft: 8 }}>
            <span style={{ color: "#ff6b35", flexShrink: 0, fontFamily: "'Space Mono', monospace", fontSize: 12, minWidth: 20 }}>{num}.</span>
            <span style={{ color: "#cdd6f4", fontSize: 14, lineHeight: 1.6 }}>{renderInline(line.replace(/^\d+\. /, ""))}</span>
          </div>
        );
      }
      if (line.trim() === "") return <div key={i} style={{ height: 8 }} />;
      if (line.startsWith("---")) return <hr key={i} style={{ border: "none", borderTop: "1px solid #313244", margin: "16px 0" }} />;
      return <p key={i} style={{ color: "#cdd6f4", fontSize: 14, lineHeight: 1.7, margin: "3px 0" }}>{renderInline(line)}</p>;
    });
  };

  return (
    <div style={{ display: "flex", flexDirection: isUser ? "row-reverse" : "row", gap: 12, marginBottom: 24, alignItems: "flex-start" }}>
      <div style={{
        width: 36, height: 36, borderRadius: "50%", flexShrink: 0,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: isUser ? "linear-gradient(135deg, #ff3366, #ff6b35)" : "linear-gradient(135deg, #00ff88, #00ccff)",
        fontSize: 16, boxShadow: isUser ? "0 0 20px rgba(255,51,102,0.4)" : "0 0 20px rgba(0,255,136,0.4)",
      }}>
        {isUser ? "👤" : "🤖"}
      </div>
      <div style={{
        maxWidth: "80%",
        background: isUser ? "linear-gradient(135deg, rgba(255,51,102,0.15), rgba(255,107,53,0.1))" : "rgba(30, 30, 46, 0.8)",
        border: isUser ? "1px solid rgba(255,51,102,0.3)" : "1px solid rgba(0,255,136,0.15)",
        borderRadius: isUser ? "18px 4px 18px 18px" : "4px 18px 18px 18px",
        padding: "14px 18px", backdropFilter: "blur(10px)",
      }}>
        {renderText(msg.content)}
      </div>
    </div>
  );
}

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [started, setStarted] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  const sendMessage = async (text) => {
    if (!text.trim() || loading) return;
    const userMsg = { role: "user", content: text };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);
    setStarted(true);

    try {
      // 👇 Calls YOUR server at /api/chat — NOT Anthropic directly
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: newMessages,
        }),
      });
      const data = await response.json();
      const reply = data.content?.map(b => b.text || "").join("") || "Error getting response.";
      setMessages(prev => [...prev, { role: "assistant", content: reply }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: "assistant", content: "Connection error. Please try again." }]);
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0e0e1a", fontFamily: "'Inter', sans-serif", display: "flex", flexDirection: "column" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Inter:wght@400;500;600&display=swap');
        @keyframes bounce { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-8px)} }
        @keyframes fadeIn { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes glowPulse { 0%,100%{box-shadow:0 0 20px rgba(0,255,136,0.3)} 50%{box-shadow:0 0 40px rgba(0,255,136,0.6)} }
        ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-track{background:#0e0e1a} ::-webkit-scrollbar-thumb{background:#313244;border-radius:2px}
        textarea:focus{outline:none}
        .starter-btn:hover{background:rgba(0,255,136,0.15)!important;border-color:rgba(0,255,136,0.5)!important;transform:translateY(-1px)}
        .send-btn:hover{background:linear-gradient(135deg,#00ff88,#00ccff)!important;color:#0e0e1a!important}
      `}</style>

      {/* Header */}
      <div style={{ padding: "16px 24px", borderBottom: "1px solid #1e1e2e", display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(14,14,26,0.9)", backdropFilter: "blur(20px)", position: "sticky", top: 0, zIndex: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: "linear-gradient(135deg, #00ff88, #00ccff)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, animation: "glowPulse 3s ease-in-out infinite" }}>🚀</div>
          <div>
            <div style={{ color: "#fff", fontWeight: 700, fontSize: 15, fontFamily: "'Space Mono', monospace" }}>$50M STRATEGY AGENT</div>
            <div style={{ color: "#585b70", fontSize: 11, fontFamily: "'Space Mono', monospace" }}>AI PHONE PET · B2B/CONSUMER · 2025</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          {PHASES.map((p, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: i === 0 ? p.color : "#313244", boxShadow: i === 0 ? `0 0 8px ${p.color}` : "none" }} />
              <div style={{ color: "#585b70", fontSize: 8, fontFamily: "'Space Mono', monospace", whiteSpace: "nowrap" }}>{p.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "24px", maxWidth: 800, width: "100%", margin: "0 auto", boxSizing: "border-box" }}>
        {!started && (
          <div style={{ animation: "fadeIn 0.6s ease-out", marginBottom: 32 }}>
            <div style={{ background: "linear-gradient(135deg, rgba(0,255,136,0.05), rgba(0,204,255,0.05))", border: "1px solid rgba(0,255,136,0.2)", borderRadius: 20, padding: 32, marginBottom: 24 }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🤖📱💰</div>
              <h1 style={{ color: "#fff", fontSize: 26, fontWeight: 800, margin: "0 0 8px", fontFamily: "'Space Mono', monospace", lineHeight: 1.3 }}>
                Your $50M AI Roadmap<br /><span style={{ color: "#00ff88" }}>Starts Here</span>
              </h1>
              <p style={{ color: "#a6adc8", fontSize: 14, lineHeight: 1.7, margin: "12px 0 0" }}>
                I'm your elite strategy agent. Tell me your ideas and I'll help you build a concrete, executable plan to reach <strong style={{ color: "#ffd700" }}>$50M revenue</strong> by Dec 31, 2025.
              </p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 24 }}>
              {[
                { label: "Target Revenue", value: "$50M", sub: "by Dec 31, 2025", color: "#ffd700" },
                { label: "Days Remaining", value: "~254", sub: "to hit the number", color: "#00ff88" },
                { label: "Market Size", value: "$50B+", sub: "AI assistant TAM", color: "#00ccff" },
              ].map((stat, i) => (
                <div key={i} style={{ background: "rgba(30,30,46,0.6)", border: `1px solid ${stat.color}22`, borderRadius: 14, padding: 16, textAlign: "center" }}>
                  <div style={{ color: stat.color, fontSize: 22, fontWeight: 800, fontFamily: "'Space Mono', monospace" }}>{stat.value}</div>
                  <div style={{ color: "#cdd6f4", fontSize: 11, fontWeight: 600, marginTop: 4 }}>{stat.label}</div>
                  <div style={{ color: "#585b70", fontSize: 10, marginTop: 2 }}>{stat.sub}</div>
                </div>
              ))}
            </div>
            <div>
              <div style={{ color: "#585b70", fontSize: 11, fontFamily: "'Space Mono', monospace", marginBottom: 12, textTransform: "uppercase", letterSpacing: 2 }}>▸ Quick Start Questions</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {STARTER_QUESTIONS.map((q, i) => (
                  <button key={i} className="starter-btn" onClick={() => sendMessage(q)} style={{ background: "rgba(30,30,46,0.6)", border: "1px solid rgba(0,255,136,0.2)", borderRadius: 10, padding: "12px 16px", color: "#cdd6f4", fontSize: 13, textAlign: "left", cursor: "pointer", transition: "all 0.2s", fontFamily: "'Inter', sans-serif" }}>
                    <span style={{ color: "#00ff88", marginRight: 10, fontFamily: "'Space Mono', monospace", fontSize: 11 }}>0{i + 1}</span>{q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} style={{ animation: "fadeIn 0.3s ease-out" }}><Message msg={msg} /></div>
        ))}

        {loading && (
          <div style={{ display: "flex", gap: 12, marginBottom: 24 }}>
            <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg, #00ff88, #00ccff)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>🤖</div>
            <div style={{ background: "rgba(30,30,46,0.8)", border: "1px solid rgba(0,255,136,0.15)", borderRadius: "4px 18px 18px 18px" }}><TypingIndicator /></div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ padding: "16px 24px 24px", borderTop: "1px solid #1e1e2e", background: "rgba(14,14,26,0.95)", backdropFilter: "blur(20px)", maxWidth: 800, width: "100%", margin: "0 auto", boxSizing: "border-box" }}>
        <div style={{ display: "flex", gap: 12, alignItems: "flex-end", background: "rgba(30,30,46,0.8)", border: "1px solid rgba(0,255,136,0.25)", borderRadius: 16, padding: "12px 16px" }}>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(input); } }}
            placeholder="Ask anything about your $50M plan... (Enter to send)"
            rows={1}
            style={{ flex: 1, background: "none", border: "none", color: "#cdd6f4", fontSize: 14, resize: "none", fontFamily: "'Inter', sans-serif", lineHeight: 1.6, maxHeight: 120, overflowY: "auto" }}
            onInput={(e) => { e.target.style.height = "auto"; e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px"; }}
          />
          <button className="send-btn" onClick={() => sendMessage(input)} disabled={!input.trim() || loading} style={{ width: 38, height: 38, borderRadius: 10, border: "none", background: input.trim() ? "linear-gradient(135deg, #00ff88, #00ccff)" : "#313244", color: input.trim() ? "#0e0e1a" : "#585b70", fontSize: 16, cursor: input.trim() ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all 0.2s", fontWeight: 700 }}>↑</button>
        </div>
        <div style={{ color: "#313244", fontSize: 10, textAlign: "center", marginTop: 8, fontFamily: "'Space Mono', monospace" }}>POWERED BY CLAUDE · STRATEGY AGENT v1.0</div>
      </div>
    </div>
  );
}
