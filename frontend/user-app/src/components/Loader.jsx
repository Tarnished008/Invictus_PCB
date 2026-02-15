import { useEffect, useState } from "react";

const LOADING_PHRASES = [
  "Parsing component data...",
  "Syncing with PostgreSQL...",
  "Scoring inventory via AI engine...",
  "Validating BOM entries...",
  "Calculating stock priorities...",
  "Fetching transaction logs...",
  "Running Gradient AI inference...",
  "Updating component frequencies...",
];

/* ── Inline keyframes via a style tag ── */
const KEYFRAMES = `
  @keyframes spin360 { to { transform: rotate(360deg); } }
  @keyframes spin360r { to { transform: rotate(-360deg); } }
  @keyframes pulse { 0%,100%{opacity:.3;transform:scale(.8)} 50%{opacity:1;transform:scale(1)} }
  @keyframes barFill { from{width:0} to{width:var(--w,60%)} }
  @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.3} }
`;

/* ── Main spinner variant ── */
const SpinnerRings = () => (
  <div style={{ position: "relative", width: "72px", height: "72px" }}>
    {/* Outer ring */}
    <div style={{
      position: "absolute", inset: 0, borderRadius: "50%",
      border: "2px solid transparent",
      borderTopColor: "#00d4ff",
      borderRightColor: "rgba(0,212,255,0.2)",
      animation: "spin360 1.2s linear infinite",
    }} />
    {/* Middle ring */}
    <div style={{
      position: "absolute", inset: "10px", borderRadius: "50%",
      border: "1.5px solid transparent",
      borderBottomColor: "#6366f1",
      borderLeftColor: "rgba(99,102,241,0.2)",
      animation: "spin360r 1.6s linear infinite",
    }} />
    {/* Inner dot */}
    <div style={{
      position: "absolute", inset: "22px", borderRadius: "50%",
      background: "radial-gradient(circle, rgba(0,212,255,0.4), transparent 60%)",
      animation: "pulse 2s ease infinite",
    }} />
    {/* Core */}
    <div style={{
      position: "absolute", top: "50%", left: "50%",
      transform: "translate(-50%,-50%)",
      width: "10px", height: "10px", borderRadius: "50%",
      background: "#00d4ff",
      boxShadow: "0 0 12px #00d4ff, 0 0 24px rgba(0,212,255,0.4)",
    }} />
  </div>
);

/* ── Dot-pulse variant ── */
const DotPulse = () => (
  <div style={{ display: "flex", gap: "8px" }}>
    {[0, 1, 2, 3].map(i => (
      <div key={i} style={{
        width: "8px", height: "8px", borderRadius: "50%",
        background: "#00d4ff",
        animation: `pulse 1.2s ease ${i * 0.2}s infinite`,
        boxShadow: "0 0 6px rgba(0,212,255,0.5)",
      }} />
    ))}
  </div>
);

/* ── Progress bar variant ── */
const ProgressBar = ({ progress = 0, label = "" }) => (
  <div style={{ width: "100%" }}>
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
      <span style={{ fontFamily: "'JetBrains Mono'", fontSize: "10px", color: "#94a3c8", letterSpacing: "0.06em" }}>
        {label}
      </span>
      <span style={{ fontFamily: "'Syne'", fontSize: "12px", fontWeight: 700, color: "#00d4ff" }}>
        {progress}%
      </span>
    </div>
    <div style={{ height: "3px", background: "rgba(99,179,255,0.1)", borderRadius: "2px", overflow: "hidden" }}>
      <div style={{
        height: "100%",
        width: `${progress}%`,
        background: "linear-gradient(90deg, #3b82f6, #00d4ff)",
        borderRadius: "2px",
        boxShadow: "0 0 8px rgba(0,212,255,0.5)",
        transition: "width 0.3s ease",
      }} />
    </div>
  </div>
);

/* ── Main Loader Component ── */
const Loader = ({
  variant = "spinner",      // "spinner" | "dots" | "fullscreen" | "inline" | "progress"
  message = "",
  progress = null,          // 0–100 for progress variant
  size = "md",
  overlay = false,
}) => {
  const [phrase, setPhrase] = useState(LOADING_PHRASES[0]);
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [dots, setDots] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setPhraseIdx(i => {
        const next = (i + 1) % LOADING_PHRASES.length;
        setPhrase(LOADING_PHRASES[next]);
        return next;
      });
    }, 2000);
    const d = setInterval(() => setDots(v => (v + 1) % 4), 400);
    return () => { clearInterval(t); clearInterval(d); };
  }, []);

  const displayMessage = message || phrase;
  const dotStr = ".".repeat(dots);

  if (variant === "inline") {
    return (
      <>
        <style>{KEYFRAMES}</style>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <DotPulse />
          <span style={{ fontFamily: "'JetBrains Mono'", fontSize: "11px", color: "#94a3c8" }}>
            {displayMessage}{dotStr}
          </span>
        </div>
      </>
    );
  }

  if (variant === "dots") {
    return (
      <>
        <style>{KEYFRAMES}</style>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px", padding: "24px" }}>
          <DotPulse />
          <span style={{ fontFamily: "'JetBrains Mono'", fontSize: "11px", color: "#94a3c8", letterSpacing: "0.06em" }}>
            {displayMessage}{dotStr}
          </span>
        </div>
      </>
    );
  }

  if (variant === "progress") {
    return (
      <>
        <style>{KEYFRAMES}</style>
        <div style={{ padding: "24px 0", width: "100%" }}>
          <ProgressBar progress={progress ?? 0} label={displayMessage} />
        </div>
      </>
    );
  }

  /* Fullscreen & spinner variants */
  const isFullscreen = variant === "fullscreen";
  const wrapStyle = isFullscreen
    ? styles.fullscreen
    : overlay
    ? styles.overlay
    : styles.center;

  return (
    <>
      <style>{KEYFRAMES}</style>
      <div style={wrapStyle}>
        <div style={styles.card}>
          {/* Grid pattern */}
          <div style={styles.grid} />

          {/* Logo header */}
          <div style={styles.logoRow}>
            <div style={styles.logoDot} />
            <span style={styles.logoText}>TARNISHED</span>
            <span style={styles.logoSub}>PCB Inventory OS</span>
          </div>

          {/* Spinner */}
          <div style={{ marginBottom: "24px" }}>
            <SpinnerRings />
          </div>

          {/* Status message */}
          <div style={styles.messageRow}>
            <span style={styles.cursor} />
            <span style={styles.message}>{displayMessage}{dotStr}</span>
          </div>

          {/* Progress bar for fullscreen */}
          {isFullscreen && (
            <div style={{ width: "200px", marginTop: "16px" }}>
              <ProgressBar progress={progress ?? 0} label="" />
            </div>
          )}

          {/* System stats row */}
          <div style={styles.statsRow}>
            {["AI Engine", "PostgreSQL", "BOM Parser"].map((s, i) => (
              <div key={i} style={styles.statChip}>
                <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#10b981", boxShadow: "0 0 4px #10b981", display: "inline-block" }} />
                <span style={styles.statText}>{s}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

const styles = {
  fullscreen: {
    position: "fixed",
    inset: 0,
    background: "rgba(3,4,10,0.95)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 9999,
  },
  overlay: {
    position: "absolute",
    inset: 0,
    background: "rgba(3,4,10,0.7)",
    backdropFilter: "blur(6px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 100,
    borderRadius: "inherit",
  },
  center: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "48px",
  },
  card: {
    position: "relative",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "0",
    padding: "40px",
    background: "#0c1220",
    border: "1px solid rgba(99,179,255,0.12)",
    borderRadius: "20px",
    boxShadow: "0 0 60px rgba(0,212,255,0.06), 0 20px 40px rgba(0,0,0,0.6)",
    overflow: "hidden",
    minWidth: "280px",
  },
  grid: {
    position: "absolute",
    inset: 0,
    backgroundImage: "linear-gradient(rgba(99,179,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(99,179,255,0.04) 1px, transparent 1px)",
    backgroundSize: "30px 30px",
    pointerEvents: "none",
  },
  logoRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "28px",
    position: "relative",
    zIndex: 1,
  },
  logoDot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    background: "#00d4ff",
    boxShadow: "0 0 8px #00d4ff",
    animation: "pulse 1.5s ease infinite",
  },
  logoText: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "14px",
    fontWeight: 800,
    color: "#e8f0fe",
    letterSpacing: "0.18em",
  },
  logoSub: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "9px",
    color: "#4b5e82",
    letterSpacing: "0.1em",
  },
  messageRow: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    marginTop: "4px",
    position: "relative",
    zIndex: 1,
  },
  cursor: {
    display: "inline-block",
    width: "2px",
    height: "14px",
    background: "#00d4ff",
    animation: "blink 1s step-end infinite",
  },
  message: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "12px",
    color: "#94a3c8",
    letterSpacing: "0.04em",
    maxWidth: "240px",
    textAlign: "center",
  },
  statsRow: {
    display: "flex",
    gap: "8px",
    marginTop: "20px",
    position: "relative",
    zIndex: 1,
  },
  statChip: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    padding: "4px 8px",
    background: "rgba(16,185,129,0.06)",
    border: "1px solid rgba(16,185,129,0.15)",
    borderRadius: "99px",
  },
  statText: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "9px",
    color: "#4b5e82",
    letterSpacing: "0.08em",
  },
};

export default Loader;