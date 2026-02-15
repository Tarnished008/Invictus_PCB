import { useState } from "react";

const KEYFRAMES = `
  @keyframes spin360 { to { transform: rotate(360deg); } }
  @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
  @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
  @keyframes fadeInUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
`;

const Login = ({ onLogin }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [focusField, setFocusField] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) { setError("All fields required"); return; }
    setLoading(true);
    setError("");
    await new Promise(r => setTimeout(r, 1600));
    setLoading(false);
    onLogin && onLogin({ email });
  };

  return (
    <>
      <style>{KEYFRAMES}</style>
      <div style={styles.root}>
        {/* Grid */}
        <div style={styles.grid} />
        {/* Glow */}
        <div style={styles.glow1} />
        <div style={styles.glow2} />

        {/* Floating dots */}
        {[...Array(8)].map((_, i) => (
          <div key={i} style={{
            position: "fixed",
            width: "3px", height: "3px", borderRadius: "50%",
            background: i % 2 === 0 ? "rgba(0,212,255,0.4)" : "rgba(99,102,241,0.4)",
            top: `${10 + i * 11}%`,
            left: `${5 + i * 12}%`,
            animation: `float ${2.5 + i * 0.3}s ease infinite`,
            animationDelay: `${i * 0.4}s`,
          }} />
        ))}

        <div style={styles.card}>
          {/* Corner markers */}
          <div style={styles.c1} /><div style={styles.c2} />
          <div style={styles.c3} /><div style={styles.c4} />

          {/* Logo */}
          <div style={styles.logoArea}>
            <div style={styles.logoIconOuter}>
              <div style={styles.logoIconInner}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" stroke="#00d4ff" strokeWidth="1.5" strokeLinejoin="round"/>
                  <path d="M2 17l10 5 10-5" stroke="#00d4ff" strokeWidth="1.5" strokeLinejoin="round"/>
                  <path d="M2 12l10 5 10-5" stroke="rgba(0,212,255,0.5)" strokeWidth="1.5" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>
            <div style={styles.logoText}>TARNISHED</div>
            <div style={styles.logoSub}>PCB Inventory Intelligence System</div>
          </div>

          {/* Status bar */}
          <div style={styles.statusBar}>
            <div style={styles.statusDot} />
            <span style={styles.statusMsg}>System online · All services operational</span>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} style={styles.form}>
            {/* Email */}
            <div style={styles.fieldWrap}>
              <label style={styles.label}>EMAIL ADDRESS</label>
              <div style={{
                ...styles.inputWrap,
                borderColor: focusField === "email" ? "rgba(0,212,255,0.5)" : error ? "rgba(244,63,94,0.3)" : "rgba(99,179,255,0.12)",
                boxShadow: focusField === "email" ? "0 0 0 3px rgba(0,212,255,0.07)" : "none",
              }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ color: focusField === "email" ? "#00d4ff" : "#4b5e82", flexShrink: 0, transition: "color 0.2s" }}>
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="currentColor" strokeWidth="1.5"/>
                  <polyline points="22,6 12,13 2,6" stroke="currentColor" strokeWidth="1.5"/>
                </svg>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onFocus={() => setFocusField("email")}
                  onBlur={() => setFocusField(null)}
                  placeholder="manager@tarnished.io"
                  style={styles.input}
                  autoComplete="email"
                />
                {email && <div style={styles.fieldCheck}>✓</div>}
              </div>
            </div>

            {/* Password */}
            <div style={styles.fieldWrap}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <label style={styles.label}>PASSWORD</label>
                <button type="button" style={styles.forgotBtn}>Forgot?</button>
              </div>
              <div style={{
                ...styles.inputWrap,
                borderColor: focusField === "pass" ? "rgba(0,212,255,0.5)" : error ? "rgba(244,63,94,0.3)" : "rgba(99,179,255,0.12)",
                boxShadow: focusField === "pass" ? "0 0 0 3px rgba(0,212,255,0.07)" : "none",
              }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ color: focusField === "pass" ? "#00d4ff" : "#4b5e82", flexShrink: 0, transition: "color 0.2s" }}>
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" stroke="currentColor" strokeWidth="1.5"/>
                  <path d="M7 11V7a5 5 0 0110 0v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  onFocus={() => setFocusField("pass")}
                  onBlur={() => setFocusField(null)}
                  placeholder="••••••••"
                  style={styles.input}
                  autoComplete="current-password"
                />
                <button type="button" style={styles.togglePassBtn} onClick={() => setShowPass(v => !v)}>
                  {showPass
                    ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94" stroke="#4b5e82" strokeWidth="1.5"/><path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19" stroke="#4b5e82" strokeWidth="1.5"/><line x1="1" y1="1" x2="23" y2="23" stroke="#4b5e82" strokeWidth="1.5"/></svg>
                    : <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="#4b5e82" strokeWidth="1.5"/><circle cx="12" cy="12" r="3" stroke="#4b5e82" strokeWidth="1.5"/></svg>
                  }
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div style={styles.errorMsg}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="#f43f5e" strokeWidth="1.5"/><line x1="12" y1="8" x2="12" y2="12" stroke="#f43f5e" strokeWidth="1.5"/><line x1="12" y1="16" x2="12.01" y2="16" stroke="#f43f5e" strokeWidth="2"/></svg>
                {error}
              </div>
            )}

            {/* Submit */}
            <button type="submit" style={styles.submitBtn} disabled={loading}>
              {loading ? (
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div style={{
                    width: "16px", height: "16px", borderRadius: "50%",
                    border: "2px solid rgba(255,255,255,0.3)",
                    borderTopColor: "#fff",
                    animation: "spin360 0.8s linear infinite",
                  }} />
                  Authenticating...
                </div>
              ) : (
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                    <polyline points="10 17 15 12 10 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                    <line x1="15" y1="12" x2="3" y2="12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                  Authenticate
                </div>
              )}
            </button>
          </form>

          {/* Footer */}
          <div style={styles.footer}>
            <span style={styles.footerText}>Store Manager Access Only</span>
            <span style={styles.footerDot}>·</span>
            <span style={styles.footerText}>v1.0.0</span>
          </div>
        </div>
      </div>
    </>
  );
};

const styles = {
  root: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#03040a",
    position: "relative",
    overflow: "hidden",
    fontFamily: "'JetBrains Mono', monospace",
  },
  grid: {
    position: "fixed", inset: 0,
    backgroundImage: "linear-gradient(rgba(99,179,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(99,179,255,0.04) 1px, transparent 1px)",
    backgroundSize: "40px 40px",
    pointerEvents: "none",
  },
  glow1: {
    position: "fixed", top: "-20%", left: "10%",
    width: "600px", height: "600px", borderRadius: "50%",
    background: "radial-gradient(circle, rgba(0,212,255,0.04), transparent 70%)",
    pointerEvents: "none",
  },
  glow2: {
    position: "fixed", bottom: "-20%", right: "10%",
    width: "500px", height: "500px", borderRadius: "50%",
    background: "radial-gradient(circle, rgba(99,102,241,0.04), transparent 70%)",
    pointerEvents: "none",
  },
  card: {
    position: "relative",
    width: "440px",
    background: "#0c1220",
    border: "1px solid rgba(99,179,255,0.12)",
    borderRadius: "20px",
    padding: "40px",
    boxShadow: "0 0 60px rgba(0,212,255,0.06), 0 20px 50px rgba(0,0,0,0.7)",
    animation: "fadeInUp 0.5s ease",
    overflow: "hidden",
  },
  c1: { position: "absolute", top: 8, left: 8, width: 12, height: 12, borderTop: "2px solid rgba(0,212,255,0.4)", borderLeft: "2px solid rgba(0,212,255,0.4)" },
  c2: { position: "absolute", top: 8, right: 8, width: 12, height: 12, borderTop: "2px solid rgba(0,212,255,0.4)", borderRight: "2px solid rgba(0,212,255,0.4)" },
  c3: { position: "absolute", bottom: 8, left: 8, width: 12, height: 12, borderBottom: "2px solid rgba(0,212,255,0.4)", borderLeft: "2px solid rgba(0,212,255,0.4)" },
  c4: { position: "absolute", bottom: 8, right: 8, width: 12, height: 12, borderBottom: "2px solid rgba(0,212,255,0.4)", borderRight: "2px solid rgba(0,212,255,0.4)" },
  logoArea: {
    display: "flex", flexDirection: "column", alignItems: "center",
    gap: "8px", marginBottom: "24px",
  },
  logoIconOuter: {
    width: "64px", height: "64px", borderRadius: "16px",
    background: "linear-gradient(135deg, rgba(0,212,255,0.1), rgba(99,102,241,0.08))",
    border: "1px solid rgba(0,212,255,0.2)",
    display: "flex", alignItems: "center", justifyContent: "center",
    boxShadow: "0 0 24px rgba(0,212,255,0.12)",
    animation: "float 4s ease infinite",
  },
  logoIconInner: {
    display: "flex", alignItems: "center", justifyContent: "center",
  },
  logoText: {
    fontFamily: "'Syne', sans-serif", fontSize: "22px", fontWeight: 800,
    color: "#e8f0fe", letterSpacing: "0.2em",
  },
  logoSub: {
    fontFamily: "'JetBrains Mono', monospace", fontSize: "10px",
    color: "#4b5e82", letterSpacing: "0.1em", textAlign: "center",
    textTransform: "uppercase",
  },
  statusBar: {
    display: "flex", alignItems: "center", justifyContent: "center",
    gap: "7px", padding: "8px 16px",
    background: "rgba(16,185,129,0.06)", border: "1px solid rgba(16,185,129,0.15)",
    borderRadius: "99px", marginBottom: "28px",
  },
  statusDot: {
    width: "6px", height: "6px", borderRadius: "50%",
    background: "#10b981", boxShadow: "0 0 6px #10b981",
  },
  statusMsg: {
    fontFamily: "'JetBrains Mono', monospace", fontSize: "10px",
    color: "#10b981", letterSpacing: "0.06em",
  },
  form: { display: "flex", flexDirection: "column", gap: "16px" },
  fieldWrap: { display: "flex", flexDirection: "column", gap: "6px" },
  label: {
    fontFamily: "'JetBrains Mono', monospace", fontSize: "9px",
    fontWeight: 700, color: "#4b5e82", letterSpacing: "0.14em",
  },
  inputWrap: {
    display: "flex", alignItems: "center", gap: "10px",
    background: "rgba(99,179,255,0.04)",
    border: "1px solid rgba(99,179,255,0.12)",
    borderRadius: "8px", padding: "12px 14px",
    transition: "border-color 0.2s, box-shadow 0.2s",
  },
  input: {
    flex: 1, background: "transparent", border: "none", outline: "none",
    fontFamily: "'JetBrains Mono', monospace", fontSize: "13px",
    color: "#e8f0fe", caretColor: "#00d4ff",
  },
  fieldCheck: {
    color: "#10b981", fontSize: "13px", flexShrink: 0,
  },
  togglePassBtn: {
    background: "transparent", border: "none", cursor: "pointer",
    padding: "0", display: "flex", alignItems: "center",
  },
  forgotBtn: {
    fontFamily: "'JetBrains Mono', monospace", fontSize: "9px",
    color: "#00d4ff", background: "transparent", border: "none",
    cursor: "pointer", letterSpacing: "0.08em", textTransform: "uppercase",
  },
  errorMsg: {
    display: "flex", alignItems: "center", gap: "6px",
    fontFamily: "'JetBrains Mono', monospace", fontSize: "11px",
    color: "#f43f5e", background: "rgba(244,63,94,0.07)",
    border: "1px solid rgba(244,63,94,0.2)", borderRadius: "6px",
    padding: "8px 12px",
  },
  submitBtn: {
    width: "100%", padding: "14px",
    background: "linear-gradient(135deg, #0078ff, #00d4ff)",
    border: "none", borderRadius: "9px", color: "#fff",
    fontFamily: "'Syne', sans-serif", fontSize: "13px", fontWeight: 700,
    letterSpacing: "0.1em", textTransform: "uppercase",
    cursor: "pointer", transition: "all 0.2s",
    boxShadow: "0 4px 16px rgba(0,212,255,0.25)",
    display: "flex", alignItems: "center", justifyContent: "center",
    marginTop: "4px",
  },
  footer: {
    display: "flex", alignItems: "center", justifyContent: "center",
    gap: "8px", marginTop: "20px",
  },
  footerText: {
    fontFamily: "'JetBrains Mono', monospace", fontSize: "10px",
    color: "#4b5e82", letterSpacing: "0.06em",
  },
  footerDot: { color: "rgba(99,179,255,0.3)", fontSize: "10px" },
};

export default Login;