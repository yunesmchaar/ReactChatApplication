import { useState, useEffect, useRef } from "react";

// ─── ICONS ───────────────────────────────────────────────────────────────────
const SendIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
  </svg>
);
const EyeIcon = ({ off }) => off ? (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
    <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/>
    <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/>
    <line x1="1" y1="1" x2="23" y2="23"/>
  </svg>
) : (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
);
const TranslateIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14">
    <path d="M12.87 15.07l-2.54-2.51.03-.03A17.52 17.52 0 0014.07 6H17V4h-7V2H8v2H1v2h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z"/>
  </svg>
);
const LogoutIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>
  </svg>
);
const CheckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="12" height="12">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);
const DoubleCheckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="16" height="16">
    <polyline points="17 1 9 13 5 9"/><polyline points="23 1 15 13 11 9"/>
  </svg>
);

// ─── TRANSLATION ENGINE ───────────────────────────────────────────────────────
async function translateMessage(text, fromLang, toLang, apiKey) {
  if (fromLang === toLang) return text;
  
  const langNames = {
    fr: "French",
    ar: "Arabic (Modern Standard Arabic and Moroccan Darija)",
    dar: "Moroccan Darija (Moroccan Arabic dialect)"
  };

  const prompt = `You are a professional translator specialized in French, Arabic, and Moroccan Darija (Moroccan Arabic dialect). 

Translate the following text from ${langNames[fromLang] || fromLang} to ${langNames[toLang] || toLang}.

Rules:
- Return ONLY the translated text, nothing else
- No explanations, no notes, no alternatives
- Keep emojis as-is
- Preserve the tone (formal/informal)
- If translating to Darija, use Latin script (Franco-Arab style is acceptable)

Text to translate: "${text}"`;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        messages: [{ role: "user", content: prompt }]
      })
    });
    const data = await response.json();
    return data.content?.[0]?.text?.trim() || text;
  } catch {
    return text;
  }
}

// ─── LANGUAGE CONFIG ──────────────────────────────────────────────────────────
const LANGUAGES = {
  fr: { label: "Français", flag: "🇫🇷", name: "Français" },
  ar: { label: "العربية", flag: "🇲🇦", name: "Arabe" },
  dar: { label: "Darija", flag: "🇲🇦", name: "Darija" },
};

const LANG_PAIRS = {
  fr: ["ar", "dar"],
  ar: ["fr"],
  dar: ["fr"],
};

// ─── DEMO CONTACTS ────────────────────────────────────────────────────────────
const DEMO_CONTACTS = [
  { id: "ahmed", name: "Ahmed Benali", avatar: "A", lang: "ar", country: "🇲🇦 Casablanca", status: "online" },
  { id: "youssef", name: "Youssef Chrif", avatar: "Y", lang: "dar", country: "🇲🇦 Rabat", status: "online" },
  { id: "marie", name: "Marie Dupont", avatar: "M", lang: "fr", country: "🇫🇷 Paris", status: "online" },
  { id: "lucas", name: "Lucas Bernard", avatar: "L", lang: "fr", country: "🇫🇷 Lyon", status: "away" },
];

// ─── INITIAL DEMO MESSAGES ────────────────────────────────────────────────────
const DEMO_MESSAGES = {
  ahmed: [
    { id: 1, senderId: "ahmed", text: "السلام عليكم! كيف داير؟", translated: "Bonjour! Comment ça va?", time: "09:15", read: true },
    { id: 2, senderId: "me", text: "Bonjour Ahmed! Je vais très bien merci 😊", translated: "السلام! أنا بخير، شكراً 😊", time: "09:17", read: true },
    { id: 3, senderId: "ahmed", text: "واش كنتعاون فشي؟", translated: "Est-ce que je peux t'aider avec quelque chose?", time: "09:18", read: true },
  ],
  marie: [
    { id: 1, senderId: "marie", text: "Bonjour! Tu habites à Casablanca?", translated: "صباح الخير! واش ساكن فالدار البيضاء؟", time: "10:30", read: true },
    { id: 2, senderId: "me", text: "نعم، أنا ساكن فالدار البيضاء من 10 سنين", translated: "Oui, j'habite à Casablanca depuis 10 ans", time: "10:32", read: true },
  ],
  youssef: [
    { id: 1, senderId: "youssef", text: "Labas! Wach kayn chi jdid?", translated: "Ça va! Il y a du nouveau?", time: "11:00", read: false },
  ],
  lucas: [],
};

// ─── STYLES ───────────────────────────────────────────────────────────────────
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Inter', sans-serif; }
  
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 2px; }
  
  @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes slideIn { from { opacity: 0; transform: translateX(-20px); } to { opacity: 1; transform: translateX(0); } }
  @keyframes pulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.05); } }
  @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  @keyframes dots { 0%,80%,100% { transform: scale(0); opacity: 0.5; } 40% { transform: scale(1); opacity: 1; } }
  @keyframes shimmer { 0% { background-position: -200px 0; } 100% { background-position: 200px 0; } }
`;

// ─── COMPONENTS ───────────────────────────────────────────────────────────────

function Spinner() {
  return (
    <div style={{ display: "flex", gap: 4, alignItems: "center", padding: "4px 8px" }}>
      {[0,1,2].map(i => (
        <div key={i} style={{
          width: 6, height: 6, borderRadius: "50%", background: "#94a3b8",
          animation: `dots 1.4s infinite ease-in-out ${i * 0.16}s`
        }}/>
      ))}
    </div>
  );
}

function Avatar({ name, size = 40, color = "#2563eb" }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: `linear-gradient(135deg, ${color}, ${color}dd)`,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.4, fontWeight: 700, color: "#fff", flexShrink: 0,
      boxShadow: `0 2px 8px ${color}44`
    }}>
      {name?.[0]?.toUpperCase()}
    </div>
  );
}

// ─── AUTH PAGE ────────────────────────────────────────────────────────────────
function AuthPage({ onAuth }) {
  const [mode, setMode] = useState("signin");
  const [form, setForm] = useState({ name: "", username: "", password: "", lang: "fr", country: "fr" });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const USERS_KEY = "mchr_users";
  const getUsers = () => JSON.parse(localStorage.getItem(USERS_KEY) || "[]");

  const handleSubmit = async () => {
    setError("");
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));

    if (mode === "signup") {
      if (!form.name || !form.username || !form.password) { setError("Tous les champs sont requis"); setLoading(false); return; }
      const users = getUsers();
      if (users.find(u => u.username === form.username)) { setError("Nom d'utilisateur déjà pris"); setLoading(false); return; }
      const user = { ...form, id: Date.now().toString() };
      localStorage.setItem(USERS_KEY, JSON.stringify([...users, user]));
      onAuth(user);
    } else {
      if (!form.username || !form.password) { setError("Veuillez remplir tous les champs"); setLoading(false); return; }
      const users = getUsers();
      const user = users.find(u => u.username === form.username && u.password === form.password);
      if (!user) { setError("Identifiants incorrects"); setLoading(false); return; }
      onAuth(user);
    }
    setLoading(false);
  };

  const inputStyle = {
    width: "100%", padding: "12px 16px", borderRadius: 12,
    border: "1.5px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.07)",
    color: "#fff", fontSize: 15, outline: "none", transition: "border 0.2s",
    fontFamily: "Inter, sans-serif"
  };
  const labelStyle = { fontSize: 12, color: "#94a3b8", fontWeight: 600, marginBottom: 6, display: "block", letterSpacing: 0.5 };

  return (
    <div style={{
      minHeight: "100vh", background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: 20
    }}>
      <style>{styles}</style>
      
      {/* Background blobs */}
      <div style={{ position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        <div style={{ position: "absolute", top: "-10%", right: "-10%", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(99,102,241,0.3) 0%, transparent 70%)" }}/>
        <div style={{ position: "absolute", bottom: "-10%", left: "-10%", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(16,185,129,0.2) 0%, transparent 70%)" }}/>
      </div>

      <div style={{
        width: "100%", maxWidth: 420, animation: "fadeIn 0.5s ease",
        position: "relative", zIndex: 1
      }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            width: 72, height: 72, borderRadius: 24,
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            boxShadow: "0 8px 32px rgba(99,102,241,0.5)", marginBottom: 16
          }}>
            <span style={{ fontSize: 32 }}>💬</span>
          </div>
          <h1 style={{ color: "#fff", fontSize: 36, fontWeight: 800, letterSpacing: -1 }}>MCHR</h1>
          <p style={{ color: "#94a3b8", fontSize: 14, marginTop: 4 }}>Maroc ↔ France • Translation Instantanée</p>
        </div>

        {/* Card */}
        <div style={{
          background: "rgba(255,255,255,0.05)", backdropFilter: "blur(20px)",
          border: "1px solid rgba(255,255,255,0.1)", borderRadius: 24, padding: 32
        }}>
          {/* Tabs */}
          <div style={{ display: "flex", background: "rgba(255,255,255,0.05)", borderRadius: 12, padding: 4, marginBottom: 28 }}>
            {["signin", "signup"].map(m => (
              <button key={m} onClick={() => { setMode(m); setError(""); }}
                style={{
                  flex: 1, padding: "10px", borderRadius: 10, border: "none", cursor: "pointer",
                  background: mode === m ? "linear-gradient(135deg, #6366f1, #8b5cf6)" : "transparent",
                  color: mode === m ? "#fff" : "#94a3b8", fontWeight: 600, fontSize: 14,
                  transition: "all 0.2s", boxShadow: mode === m ? "0 4px 12px rgba(99,102,241,0.4)" : "none"
                }}>
                {m === "signin" ? "Connexion" : "Inscription"}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {mode === "signup" && (
              <div>
                <label style={labelStyle}>NOM COMPLET</label>
                <input style={inputStyle} placeholder="Votre nom" value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  onFocus={e => e.target.style.borderColor = "#6366f1"}
                  onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.15)"}/>
              </div>
            )}
            
            <div>
              <label style={labelStyle}>NOM D'UTILISATEUR</label>
              <input style={inputStyle} placeholder="@username" value={form.username}
                onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                onFocus={e => e.target.style.borderColor = "#6366f1"}
                onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.15)"}/>
            </div>

            <div>
              <label style={labelStyle}>MOT DE PASSE</label>
              <div style={{ position: "relative" }}>
                <input style={{ ...inputStyle, paddingRight: 44 }}
                  type={showPw ? "text" : "password"} placeholder="••••••••"
                  value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  onKeyDown={e => e.key === "Enter" && handleSubmit()}
                  onFocus={e => e.target.style.borderColor = "#6366f1"}
                  onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.15)"}/>
                <button onClick={() => setShowPw(!showPw)} style={{
                  position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)",
                  background: "none", border: "none", cursor: "pointer", color: "#94a3b8"
                }}><EyeIcon off={!showPw}/></button>
              </div>
            </div>

            {mode === "signup" && (
              <>
                <div>
                  <label style={labelStyle}>PAYS</label>
                  <select style={{ ...inputStyle, cursor: "pointer" }}
                    value={form.country} onChange={e => setForm(f => ({ ...f, country: e.target.value }))}>
                    <option value="ma">🇲🇦 Maroc</option>
                    <option value="fr">🇫🇷 France</option>
                  </select>
                </div>

                <div>
                  <label style={labelStyle}>LANGUE PRÉFÉRÉE</label>
                  <div style={{ display: "flex", gap: 8 }}>
                    {Object.entries(LANGUAGES).map(([code, lang]) => (
                      <button key={code} onClick={() => setForm(f => ({ ...f, lang: code }))}
                        style={{
                          flex: 1, padding: "10px 6px", borderRadius: 10, border: "1.5px solid",
                          borderColor: form.lang === code ? "#6366f1" : "rgba(255,255,255,0.15)",
                          background: form.lang === code ? "rgba(99,102,241,0.2)" : "transparent",
                          color: form.lang === code ? "#a5b4fc" : "#94a3b8",
                          cursor: "pointer", fontSize: 12, fontWeight: 600, transition: "all 0.2s"
                        }}>
                        <div style={{ fontSize: 18 }}>{lang.flag}</div>
                        <div style={{ marginTop: 4 }}>{lang.label}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {error && (
              <div style={{
                background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)",
                borderRadius: 10, padding: "10px 14px", color: "#fca5a5", fontSize: 13
              }}>⚠️ {error}</div>
            )}

            <button onClick={handleSubmit} disabled={loading}
              style={{
                width: "100%", padding: "14px", borderRadius: 12, border: "none",
                background: loading ? "rgba(99,102,241,0.5)" : "linear-gradient(135deg, #6366f1, #8b5cf6)",
                color: "#fff", fontWeight: 700, fontSize: 15, cursor: loading ? "default" : "pointer",
                transition: "all 0.2s", boxShadow: loading ? "none" : "0 4px 20px rgba(99,102,241,0.5)",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8
              }}>
              {loading ? (
                <><div style={{ width: 18, height: 18, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.6s linear infinite" }}/> Chargement...</>
              ) : mode === "signin" ? "Se connecter →" : "Créer le compte →"}
            </button>
          </div>

          {/* Demo hint */}
          <div style={{ marginTop: 20, padding: "12px 16px", background: "rgba(255,255,255,0.03)", borderRadius: 10, textAlign: "center" }}>
            <p style={{ color: "#64748b", fontSize: 12 }}>
              💡 Créez un compte ou connectez-vous pour accéder aux conversations démo
            </p>
          </div>
        </div>

        <p style={{ textAlign: "center", color: "#475569", fontSize: 12, marginTop: 20 }}>
          Traduit automatiquement • Sécurisé • MCHR v2.0
        </p>
      </div>
    </div>
  );
}

// ─── CHAT APP ─────────────────────────────────────────────────────────────────
function ChatApp({ user, onLogout }) {
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState(DEMO_MESSAGES);
  const [input, setInput] = useState("");
  const [translating, setTranslating] = useState(false);
  const [showTranslations, setShowTranslations] = useState({});
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile] = useState(() => window.innerWidth < 768);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, activeChat]);

  const contacts = DEMO_CONTACTS.filter(c => c.id !== user.id);
  const userLang = user.lang || "fr";
  
  const getTargetLang = (contact) => contact.lang;

  const unreadCount = (contactId) =>
    (messages[contactId] || []).filter(m => m.senderId === contactId && !m.read).length;

  const lastMsg = (contactId) => {
    const msgs = messages[contactId] || [];
    return msgs[msgs.length - 1];
  };

  const handleSend = async () => {
    if (!input.trim() || !activeChat || translating) return;
    const text = input.trim();
    setInput("");
    setTranslating(true);

    const contact = contacts.find(c => c.id === activeChat);
    const targetLang = getTargetLang(contact);

    const tempId = Date.now();
    const newMsg = {
      id: tempId, senderId: "me", text, translated: null,
      time: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
      read: false, translating: true
    };

    setMessages(prev => ({ ...prev, [activeChat]: [...(prev[activeChat] || []), newMsg] }));

    const translated = await translateMessage(text, userLang, targetLang);

    setMessages(prev => ({
      ...prev,
      [activeChat]: (prev[activeChat] || []).map(m =>
        m.id === tempId ? { ...m, translated, translating: false, read: true } : m
      )
    }));
    setTranslating(false);
    inputRef.current?.focus();
  };

  const toggleTranslation = (msgId) => {
    setShowTranslations(prev => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  const avatarColors = { ahmed: "#10b981", youssef: "#f59e0b", marie: "#3b82f6", lucas: "#8b5cf6", me: "#6366f1" };

  return (
    <div style={{
      display: "flex", height: "100vh",
      background: "#0f172a", fontFamily: "Inter, sans-serif", overflow: "hidden"
    }}>
      <style>{styles}</style>

      {/* ─── SIDEBAR ─── */}
      <div style={{
        width: sidebarOpen ? 320 : 0, minWidth: sidebarOpen ? 320 : 0,
        background: "rgba(255,255,255,0.03)", borderRight: "1px solid rgba(255,255,255,0.06)",
        display: "flex", flexDirection: "column", transition: "width 0.3s ease",
        overflow: "hidden"
      }}>
        {/* Header */}
        <div style={{
          padding: "16px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)",
          background: "rgba(255,255,255,0.02)"
        }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{
                width: 36, height: 36, borderRadius: 12,
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 18, boxShadow: "0 4px 12px rgba(99,102,241,0.4)"
              }}>💬</div>
              <div>
                <h2 style={{ color: "#fff", fontWeight: 800, fontSize: 18, letterSpacing: -0.5 }}>MCHR</h2>
                <p style={{ color: "#6366f1", fontSize: 11, fontWeight: 600 }}>Translation Live</p>
              </div>
            </div>
            <button onClick={onLogout} style={{
              background: "rgba(255,255,255,0.06)", border: "none", borderRadius: 10,
              padding: "8px", cursor: "pointer", color: "#94a3b8", transition: "all 0.2s"
            }} title="Déconnexion"><LogoutIcon/></button>
          </div>

          {/* User profile */}
          <div style={{
            display: "flex", alignItems: "center", gap: 10, padding: "10px 12px",
            background: "rgba(99,102,241,0.1)", borderRadius: 12,
            border: "1px solid rgba(99,102,241,0.2)"
          }}>
            <Avatar name={user.name} size={36} color="#6366f1"/>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ color: "#e2e8f0", fontWeight: 600, fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user.name}</p>
              <p style={{ color: "#6366f1", fontSize: 11, fontWeight: 500 }}>
                {LANGUAGES[userLang]?.flag} {LANGUAGES[userLang]?.name} • {user.country === "ma" ? "🇲🇦 Maroc" : "🇫🇷 France"}
              </p>
            </div>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#10b981", boxShadow: "0 0 6px #10b981" }}/>
          </div>
        </div>

        {/* Search */}
        <div style={{ padding: "12px 16px", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
          <div style={{ position: "relative" }}>
            <input placeholder="Rechercher..." style={{
              width: "100%", padding: "9px 14px 9px 36px", borderRadius: 10,
              border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.05)",
              color: "#94a3b8", fontSize: 13, outline: "none"
            }}/>
            <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#475569", fontSize: 14 }}>🔍</span>
          </div>
        </div>

        {/* Contact list */}
        <div style={{ flex: 1, overflowY: "auto", padding: "8px 0" }}>
          <p style={{ color: "#475569", fontSize: 11, fontWeight: 700, letterSpacing: 1, padding: "8px 20px 4px", textTransform: "uppercase" }}>Conversations</p>
          {contacts.map(contact => {
            const unread = unreadCount(contact.id);
            const last = lastMsg(contact.id);
            const isActive = activeChat === contact.id;
            return (
              <div key={contact.id} onClick={() => {
                setActiveChat(contact.id);
                setMessages(prev => ({
                  ...prev,
                  [contact.id]: (prev[contact.id] || []).map(m => ({ ...m, read: true }))
                }));
              }} style={{
                display: "flex", alignItems: "center", gap: 12, padding: "12px 20px",
                cursor: "pointer", transition: "all 0.15s",
                background: isActive ? "rgba(99,102,241,0.15)" : "transparent",
                borderLeft: `3px solid ${isActive ? "#6366f1" : "transparent"}`,
              }}
                onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
                onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = "transparent"; }}>
                <div style={{ position: "relative" }}>
                  <Avatar name={contact.name} size={44} color={avatarColors[contact.id] || "#6366f1"}/>
                  <div style={{
                    position: "absolute", bottom: 0, right: 0,
                    width: 12, height: 12, borderRadius: "50%",
                    background: contact.status === "online" ? "#10b981" : "#f59e0b",
                    border: "2px solid #0f172a"
                  }}/>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <p style={{ color: "#e2e8f0", fontWeight: 600, fontSize: 14, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 140 }}>{contact.name}</p>
                    <span style={{ color: "#475569", fontSize: 11 }}>{last?.time || ""}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 2 }}>
                    <p style={{ color: "#64748b", fontSize: 12, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 140 }}>
                      {last ? (last.senderId === "me" ? "Vous: " : "") + (last.translated || last.text).slice(0, 28) + "..." : contact.country}
                    </p>
                    {unread > 0 && (
                      <span style={{
                        background: "#6366f1", color: "#fff", borderRadius: "50%",
                        width: 18, height: 18, fontSize: 10, fontWeight: 700,
                        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
                      }}>{unread}</span>
                    )}
                  </div>
                  <p style={{ color: "#334155", fontSize: 11, marginTop: 2 }}>
                    {LANGUAGES[contact.lang]?.flag} {contact.country}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ─── MAIN CHAT AREA ─── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {activeChat ? (() => {
          const contact = contacts.find(c => c.id === activeChat);
          const chatMsgs = messages[activeChat] || [];
          return (
            <>
              {/* Chat header */}
              <div style={{
                padding: "12px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)",
                background: "rgba(255,255,255,0.02)", backdropFilter: "blur(10px)",
                display: "flex", alignItems: "center", gap: 12
              }}>
                <button onClick={() => setSidebarOpen(!sidebarOpen)} style={{
                  background: "rgba(255,255,255,0.06)", border: "none", borderRadius: 8,
                  padding: "6px 10px", cursor: "pointer", color: "#94a3b8", fontSize: 16
                }}>☰</button>
                <Avatar name={contact.name} size={40} color={avatarColors[contact.id] || "#6366f1"}/>
                <div style={{ flex: 1 }}>
                  <p style={{ color: "#fff", fontWeight: 700, fontSize: 15 }}>{contact.name}</p>
                  <p style={{ color: "#10b981", fontSize: 12, display: "flex", alignItems: "center", gap: 4 }}>
                    <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981", display: "inline-block" }}/>
                    {contact.status === "online" ? "En ligne" : "Absent"} · {contact.country}
                  </p>
                </div>
                {/* Lang indicator */}
                <div style={{
                  display: "flex", alignItems: "center", gap: 6, padding: "6px 12px",
                  background: "rgba(99,102,241,0.1)", borderRadius: 20, border: "1px solid rgba(99,102,241,0.2)"
                }}>
                  <span style={{ fontSize: 14 }}>{LANGUAGES[userLang]?.flag}</span>
                  <span style={{ color: "#94a3b8", fontSize: 12 }}>↔</span>
                  <span style={{ fontSize: 14 }}>{LANGUAGES[contact.lang]?.flag}</span>
                  <span style={{ color: "#6366f1", fontSize: 11, fontWeight: 600 }}>AUTO</span>
                </div>
              </div>

              {/* Messages */}
              <div style={{
                flex: 1, overflowY: "auto", padding: "20px 20px 8px",
                background: `radial-gradient(ellipse at top, rgba(99,102,241,0.05) 0%, transparent 70%), #0f172a`
              }}>
                {/* Date badge */}
                <div style={{ textAlign: "center", marginBottom: 16 }}>
                  <span style={{
                    background: "rgba(255,255,255,0.07)", color: "#64748b",
                    padding: "4px 12px", borderRadius: 10, fontSize: 11, fontWeight: 600
                  }}>Aujourd'hui</span>
                </div>

                {chatMsgs.map((msg, idx) => {
                  const isMe = msg.senderId === "me";
                  const showT = showTranslations[msg.id];
                  return (
                    <div key={msg.id} style={{
                      display: "flex", justifyContent: isMe ? "flex-end" : "flex-start",
                      marginBottom: 12, animation: `fadeIn 0.3s ease ${idx * 0.03}s both`
                    }}>
                      {!isMe && (
                        <div style={{ marginRight: 8, marginTop: "auto" }}>
                          <Avatar name={contact.name} size={28} color={avatarColors[contact.id] || "#6366f1"}/>
                        </div>
                      )}
                      <div style={{ maxWidth: "70%", minWidth: 80 }}>
                        <div style={{
                          padding: "10px 14px", borderRadius: isMe ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                          background: isMe
                            ? "linear-gradient(135deg, #6366f1, #7c3aed)"
                            : "rgba(255,255,255,0.08)",
                          color: "#fff", fontSize: 14, lineHeight: 1.5,
                          boxShadow: isMe ? "0 4px 12px rgba(99,102,241,0.3)" : "0 2px 8px rgba(0,0,0,0.2)",
                          wordBreak: "break-word"
                        }}>
                          {msg.text}
                        </div>

                        {/* Translation pill */}
                        {msg.translated && (
                          <div style={{ marginTop: 4 }}>
                            <button onClick={() => toggleTranslation(msg.id)} style={{
                              background: "none", border: "none", cursor: "pointer",
                              display: "flex", alignItems: "center", gap: 4,
                              color: "#6366f1", fontSize: 11, fontWeight: 600,
                              justifyContent: isMe ? "flex-end" : "flex-start", width: "100%",
                              padding: "2px 4px"
                            }}>
                              <TranslateIcon/>
                              {showT ? "Masquer" : `Voir en ${LANGUAGES[isMe ? contact.lang : userLang]?.label}`}
                            </button>
                            {showT && (
                              <div style={{
                                padding: "8px 12px", borderRadius: 10,
                                background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.2)",
                                color: "#a5b4fc", fontSize: 13, lineHeight: 1.5, marginTop: 4,
                                animation: "fadeIn 0.2s ease"
                              }}>
                                <span style={{ color: "#6366f1", fontSize: 10, fontWeight: 700, marginRight: 6 }}>
                                  {LANGUAGES[isMe ? contact.lang : userLang]?.flag}
                                </span>
                                {msg.translated}
                              </div>
                            )}
                          </div>
                        )}

                        {msg.translating && (
                          <div style={{ display: "flex", justifyContent: isMe ? "flex-end" : "flex-start" }}>
                            <div style={{
                              display: "flex", alignItems: "center", gap: 6, marginTop: 4,
                              color: "#6366f1", fontSize: 11, padding: "4px 8px",
                              background: "rgba(99,102,241,0.08)", borderRadius: 8
                            }}>
                              <div style={{ width: 10, height: 10, border: "1.5px solid #6366f1", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.6s linear infinite" }}/>
                              Traduction...
                            </div>
                          </div>
                        )}

                        {/* Time + status */}
                        <div style={{
                          display: "flex", alignItems: "center", gap: 4, marginTop: 4,
                          justifyContent: isMe ? "flex-end" : "flex-start"
                        }}>
                          <span style={{ color: "#475569", fontSize: 11 }}>{msg.time}</span>
                          {isMe && (
                            <span style={{ color: msg.read ? "#6366f1" : "#475569" }}>
                              {msg.read ? <DoubleCheckIcon/> : <CheckIcon/>}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {chatMsgs.length === 0 && (
                  <div style={{ textAlign: "center", marginTop: 40 }}>
                    <div style={{ fontSize: 48, marginBottom: 12 }}>👋</div>
                    <p style={{ color: "#475569", fontSize: 15 }}>
                      Commencez à discuter avec {contact.name}
                    </p>
                    <p style={{ color: "#334155", fontSize: 13, marginTop: 6 }}>
                      Les messages seront automatiquement traduits
                    </p>
                  </div>
                )}
                <div ref={messagesEndRef}/>
              </div>

              {/* Input */}
              <div style={{
                padding: "12px 20px", borderTop: "1px solid rgba(255,255,255,0.06)",
                background: "rgba(255,255,255,0.02)"
              }}>
                <div style={{ display: "flex", alignItems: "flex-end", gap: 10 }}>
                  <div style={{
                    flex: 1, background: "rgba(255,255,255,0.06)", borderRadius: 20,
                    border: "1px solid rgba(255,255,255,0.1)", padding: "2px",
                    display: "flex", alignItems: "flex-end", transition: "border 0.2s"
                  }}>
                    <textarea ref={inputRef}
                      value={input}
                      onChange={e => { setInput(e.target.value); e.target.style.height = "auto"; e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px"; }}
                      onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                      placeholder={`Message en ${LANGUAGES[userLang]?.label}... (sera traduit en ${LANGUAGES[contact.lang]?.label})`}
                      rows={1}
                      style={{
                        flex: 1, background: "none", border: "none", outline: "none",
                        color: "#fff", fontSize: 14, padding: "12px 16px", resize: "none",
                        fontFamily: "Inter, sans-serif", lineHeight: 1.5, maxHeight: 120,
                        overflowY: "auto"
                      }}
                    />
                    {/* Translation hint */}
                    {input && (
                      <div style={{
                        padding: "8px 12px", color: "#6366f1", fontSize: 11,
                        display: "flex", alignItems: "center", gap: 4, flexShrink: 0
                      }}>
                        <TranslateIcon/> → {LANGUAGES[contact.lang]?.flag}
                      </div>
                    )}
                  </div>

                  <button onClick={handleSend} disabled={!input.trim() || translating}
                    style={{
                      width: 48, height: 48, borderRadius: "50%", border: "none",
                      background: input.trim() && !translating
                        ? "linear-gradient(135deg, #6366f1, #7c3aed)"
                        : "rgba(255,255,255,0.08)",
                      color: input.trim() && !translating ? "#fff" : "#475569",
                      cursor: input.trim() && !translating ? "pointer" : "default",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      transition: "all 0.2s", flexShrink: 0,
                      boxShadow: input.trim() && !translating ? "0 4px 12px rgba(99,102,241,0.5)" : "none"
                    }}>
                    {translating
                      ? <div style={{ width: 18, height: 18, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.6s linear infinite" }}/>
                      : <SendIcon/>}
                  </button>
                </div>
                <p style={{ color: "#1e293b", fontSize: 10, marginTop: 6, textAlign: "center" }}>
                  Shift+Enter pour nouvelle ligne • Entrer pour envoyer
                </p>
              </div>
            </>
          );
        })() : (
          // Welcome screen
          <div style={{
            flex: 1, display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
            background: `radial-gradient(ellipse at center, rgba(99,102,241,0.05) 0%, transparent 70%), #0f172a`
          }}>
            <button onClick={() => setSidebarOpen(true)} style={{
              position: "absolute", top: 16, left: 16,
              background: "rgba(255,255,255,0.06)", border: "none", borderRadius: 8,
              padding: "8px 14px", cursor: "pointer", color: "#94a3b8"
            }}>☰ Contacts</button>

            <div style={{ textAlign: "center", padding: 40 }}>
              <div style={{
                width: 100, height: 100, borderRadius: 30,
                background: "linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.2))",
                border: "1px solid rgba(99,102,241,0.3)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 48, margin: "0 auto 24px", animation: "pulse 3s infinite"
              }}>💬</div>
              <h2 style={{ color: "#fff", fontSize: 24, fontWeight: 700, marginBottom: 8 }}>MCHR Chat</h2>
              <p style={{ color: "#64748b", fontSize: 15, marginBottom: 24, maxWidth: 340, lineHeight: 1.6 }}>
                Sélectionnez une conversation pour commencer à discuter avec traduction automatique instantanée
              </p>
              <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                {["🇲🇦 Darija", "🇲🇦 Arabe", "🇫🇷 Français"].map(lang => (
                  <span key={lang} style={{
                    background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)",
                    borderRadius: 20, padding: "6px 16px", color: "#a5b4fc", fontSize: 13, fontWeight: 600
                  }}>{lang}</span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function MCHRApp() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("mchr_session")); } catch { return null; }
  });

  const handleAuth = (u) => {
    localStorage.setItem("mchr_session", JSON.stringify(u));
    setUser(u);
  };

  const handleLogout = () => {
    localStorage.removeItem("mchr_session");
    setUser(null);
  };

  return user
    ? <ChatApp user={user} onLogout={handleLogout}/>
    : <AuthPage onAuth={handleAuth}/>;
}
