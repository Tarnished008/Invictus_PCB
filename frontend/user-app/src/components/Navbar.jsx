import { useState, useEffect } from "react";

const Navbar = ({ currentPage = "Dashboard" }) => {
  const [time, setTime] = useState(new Date());
  const [pulse, setPulse] = useState(true);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    const p = setInterval(() => setPulse(v => !v), 1400);
    return () => { clearInterval(t); clearInterval(p); };
  }, []);

  const fmt = (d) =>
    d.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });

  return (
    <nav style={styles.navbar}>
      {/* Scan line effect */}
      <div style={styles.scanLine} />

      {/* Left: Logo + breadcrumb */}
      <div style={styles.left}>
        <div style={styles.logo}>
          <div style={styles.logoIcon}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5z" stroke="#00d4ff" strokeWidth="1.5" strokeLinejoin="round"/>
              <path d="M2 17l10 5 10-5" stroke="#00d4ff" strokeWidth="1.5" strokeLinejoin="round"/>
              <path d="M2 12l10 5 10-5" stroke="rgba(0,212,255,0.5)" strokeWidth="1.5" strokeLinejoin="round"/>
            </svg>
          </div>
          <div>
            <div style={styles.logoName}>TARNISHED</div>
            <div style={styles.logoSub}>PCB Inventory OS</div>
          </div>
        </div>

        <div style={styles.separator} />

        <div style={styles.breadcrumb}>
          <span style={styles.breadcrumbRoot}>system</span>
          <span style={styles.breadcrumbSlash}>/</span>
          <span style={styles.breadcrumbPage}>{currentPage.toLowerCase()}</span>
        </div>
      </div>

      {/* Right: Indicators */}
      <div style={styles.right}>
        {/* AI engine status */}
        <div style={styles.statusChip}>
          <span style={{ ...styles.dot, background: "#10b981", boxShadow: pulse ? "0 0 8px #10b981" : "none", transition: "box-shadow 0.3s" }} />
          <span style={styles.statusText}>AI Engine Active</span>
        </div>

        <div style={styles.divider} />

        {/* DB status */}
        <div style={styles.statusChip}>
          <span style={{ ...styles.dot, background: "#3b82f6", boxShadow: pulse ? "0 0 8px #3b82f6" : "none", transition: "box-shadow 0.7s" }} />
          <span style={styles.statusText}>PostgreSQL</span>
        </div>

        <div style={styles.divider} />

        {/* Clock */}
        <div style={styles.clock}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" style={{ opacity: 0.5 }}>
            <circle cx="12" cy="12" r="10" stroke="#94a3c8" strokeWidth="1.5"/>
            <path d="M12 6v6l4 2" stroke="#94a3c8" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          <span style={styles.clockText}>{fmt(time)}</span>
        </div>

        <div style={styles.divider} />

        {/* Avatar */}
        <div style={styles.avatar}>
          <span style={styles.avatarInitials}>SM</span>
          <div style={styles.avatarGlow} />
        </div>
      </div>
    </nav>
  );
};

const styles = {
  navbar: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    height: "64px",
    background: "rgba(7,11,20,0.92)",
    backdropFilter: "blur(12px)",
    borderBottom: "1px solid rgba(99,179,255,0.1)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 24px",
    zIndex: 1000,
    overflow: "hidden",
  },
  scanLine: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "1px",
    background: "linear-gradient(90deg, transparent, rgba(0,212,255,0.6), transparent)",
    animation: "shimmer 3s linear infinite",
    backgroundSize: "200% 100%",
  },
  left: {
    display: "flex",
    alignItems: "center",
    gap: "20px",
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  logoIcon: {
    width: "36px",
    height: "36px",
    borderRadius: "8px",
    background: "linear-gradient(135deg, rgba(0,212,255,0.15), rgba(59,130,246,0.1))",
    border: "1px solid rgba(0,212,255,0.25)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 0 12px rgba(0,212,255,0.15)",
  },
  logoName: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "15px",
    fontWeight: 800,
    color: "#e8f0fe",
    letterSpacing: "0.15em",
    lineHeight: 1.1,
  },
  logoSub: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "9px",
    color: "#4b5e82",
    letterSpacing: "0.12em",
    textTransform: "uppercase",
  },
  separator: {
    width: "1px",
    height: "28px",
    background: "rgba(99,179,255,0.12)",
  },
  breadcrumb: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "12px",
    display: "flex",
    alignItems: "center",
    gap: "4px",
  },
  breadcrumbRoot: { color: "#4b5e82" },
  breadcrumbSlash: { color: "rgba(99,179,255,0.3)" },
  breadcrumbPage: { color: "#00d4ff", letterSpacing: "0.06em" },
  right: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  statusChip: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  dot: {
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    flexShrink: 0,
  },
  statusText: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "11px",
    color: "#94a3c8",
    letterSpacing: "0.04em",
  },
  divider: {
    width: "1px",
    height: "20px",
    background: "rgba(99,179,255,0.1)",
  },
  clock: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  clockText: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "12px",
    color: "#94a3c8",
    letterSpacing: "0.08em",
  },
  avatar: {
    position: "relative",
    width: "34px",
    height: "34px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, rgba(0,212,255,0.2), rgba(99,102,241,0.2))",
    border: "1px solid rgba(0,212,255,0.3)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    overflow: "hidden",
  },
  avatarInitials: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "11px",
    fontWeight: 700,
    color: "#00d4ff",
    letterSpacing: "0.06em",
    position: "relative",
    zIndex: 1,
  },
  avatarGlow: {
    position: "absolute",
    inset: 0,
    background: "radial-gradient(circle at center, rgba(0,212,255,0.1), transparent)",
  },
};

export default Navbar;