import { useState } from "react";

const NAV_ITEMS = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
        <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
        <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
        <rect x="14" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5"/>
      </svg>
    ),
  },
  {
    id: "upload",
    label: "Upload Order",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M12 15V3m0 0L8 7m4-4l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        <path d="M3 15v4a2 2 0 002 2h14a2 2 0 002-2v-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    badge: "new",
  },
  {
    id: "inventory",
    label: "Inventory",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M21 8l-9-5-9 5v8l9 5 9-5V8z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
        <path d="M12 13V3" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M3 8l9 5 9-5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" opacity="0.5"/>
      </svg>
    ),
  },
  {
    id: "analytics",
    label: "Analytics",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M3 19h18M7 10l5-5 4 4 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="7" cy="10" r="2" fill="currentColor" opacity="0.3"/>
        <circle cx="12" cy="5" r="2" fill="currentColor" opacity="0.3"/>
        <circle cx="16" cy="9" r="2" fill="currentColor" opacity="0.3"/>
        <circle cx="21" cy="4" r="2" fill="currentColor" opacity="0.3"/>
      </svg>
    ),
  },
  {
    id: "reports",
    label: "Reports",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
        <path d="M14 2v6h6M8 13h8M8 17h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
  },
];

const BOTTOM_ITEMS = [
  {
    id: "settings",
    label: "Settings",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" stroke="currentColor" strokeWidth="1.5"/>
      </svg>
    ),
  },
];

const Sidebar = ({ activePage = "dashboard", onNavigate }) => {
  const [hovered, setHovered] = useState(null);

  return (
    <aside style={styles.sidebar}>
      {/* Glow strip */}
      <div style={styles.glowStrip} />

      {/* Nav section label */}
      <div style={styles.sectionLabel}>NAVIGATION</div>

      <nav style={styles.nav}>
        {NAV_ITEMS.map((item) => {
          const isActive = activePage === item.id;
          const isHovered = hovered === item.id;
          return (
            <button
              key={item.id}
              style={{
                ...styles.navItem,
                ...(isActive ? styles.navItemActive : {}),
                ...(isHovered && !isActive ? styles.navItemHovered : {}),
              }}
              onMouseEnter={() => setHovered(item.id)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => onNavigate && onNavigate(item.id)}
            >
              {/* Active indicator */}
              {isActive && <div style={styles.activeBar} />}

              <span style={{ color: isActive ? "#00d4ff" : isHovered ? "#a5c8ff" : "#4b5e82", transition: "color 0.2s" }}>
                {item.icon}
              </span>

              <span style={{
                ...styles.navLabel,
                color: isActive ? "#e8f0fe" : isHovered ? "#a5c8ff" : "#94a3c8",
              }}>
                {item.label}
              </span>

              {item.badge && (
                <span style={styles.newBadge}>{item.badge}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Divider */}
      <div style={styles.divider} />

      {/* AI Score Widget */}
      <div style={styles.aiWidget}>
        <div style={styles.aiWidgetHeader}>
          <div style={styles.aiDot} />
          <span style={styles.aiWidgetTitle}>AI Engine</span>
        </div>
        <div style={styles.aiBar}>
          <div style={styles.aiBarFill} />
        </div>
        <div style={styles.aiStats}>
          <span style={styles.aiStatVal}>94%</span>
          <span style={styles.aiStatLabel}>model confidence</span>
        </div>
        <div style={styles.aiMeta}>
          <span style={styles.aiMetaText}>DigitalOcean Gradient AI</span>
        </div>
      </div>

      <div style={{ flex: 1 }} />

      {/* Bottom */}
      <div style={styles.bottomSection}>
        <div style={styles.sectionLabel}>SYSTEM</div>
        {BOTTOM_ITEMS.map((item) => (
          <button
            key={item.id}
            style={{ ...styles.navItem }}
            onMouseEnter={() => setHovered(item.id)}
            onMouseLeave={() => setHovered(null)}
          >
            <span style={{ color: hovered === item.id ? "#a5c8ff" : "#4b5e82", transition: "color 0.2s" }}>
              {item.icon}
            </span>
            <span style={{ ...styles.navLabel, color: hovered === item.id ? "#a5c8ff" : "#94a3c8" }}>
              {item.label}
            </span>
          </button>
        ))}

        {/* Version tag */}
        <div style={styles.version}>
          <span>v1.0.0-alpha</span>
          <span style={styles.versionDot}>●</span>
          <span>stable</span>
        </div>
      </div>
    </aside>
  );
};

const styles = {
  sidebar: {
    position: "fixed",
    top: "64px",
    left: 0,
    width: "240px",
    height: "calc(100vh - 64px)",
    background: "rgba(7,11,20,0.97)",
    borderRight: "1px solid rgba(99,179,255,0.08)",
    display: "flex",
    flexDirection: "column",
    padding: "20px 0",
    zIndex: 900,
    overflowY: "auto",
  },
  glowStrip: {
    position: "absolute",
    top: 0,
    bottom: 0,
    right: 0,
    width: "1px",
    background: "linear-gradient(180deg, transparent, rgba(0,212,255,0.3), transparent)",
  },
  sectionLabel: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "9px",
    fontWeight: 600,
    color: "#4b5e82",
    letterSpacing: "0.18em",
    padding: "0 20px",
    marginBottom: "8px",
  },
  nav: {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
    padding: "0 8px",
  },
  navItem: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "10px 12px",
    borderRadius: "8px",
    background: "transparent",
    border: "none",
    cursor: "pointer",
    transition: "background 0.2s",
    textAlign: "left",
    width: "100%",
  },
  navItemActive: {
    background: "rgba(0,212,255,0.06)",
    borderRadius: "8px",
  },
  navItemHovered: {
    background: "rgba(165,200,255,0.04)",
  },
  activeBar: {
    position: "absolute",
    left: "-8px",
    top: "50%",
    transform: "translateY(-50%)",
    width: "3px",
    height: "20px",
    background: "linear-gradient(180deg, #00d4ff, #3b82f6)",
    borderRadius: "0 3px 3px 0",
    boxShadow: "0 0 8px rgba(0,212,255,0.6)",
  },
  navLabel: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "12px",
    fontWeight: 500,
    letterSpacing: "0.04em",
    transition: "color 0.2s",
    flex: 1,
  },
  newBadge: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "8px",
    fontWeight: 700,
    color: "#00d4ff",
    background: "rgba(0,212,255,0.12)",
    border: "1px solid rgba(0,212,255,0.25)",
    padding: "1px 6px",
    borderRadius: "99px",
    letterSpacing: "0.08em",
    textTransform: "uppercase",
  },
  divider: {
    height: "1px",
    background: "rgba(99,179,255,0.07)",
    margin: "16px 16px",
  },
  aiWidget: {
    margin: "0 12px",
    padding: "14px",
    background: "linear-gradient(135deg, rgba(0,212,255,0.04), rgba(99,102,241,0.04))",
    border: "1px solid rgba(0,212,255,0.1)",
    borderRadius: "10px",
  },
  aiWidgetHeader: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    marginBottom: "10px",
  },
  aiDot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    background: "#10b981",
    boxShadow: "0 0 6px #10b981",
  },
  aiWidgetTitle: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "10px",
    fontWeight: 600,
    color: "#94a3c8",
    letterSpacing: "0.08em",
    textTransform: "uppercase",
  },
  aiBar: {
    height: "3px",
    background: "rgba(99,179,255,0.1)",
    borderRadius: "2px",
    overflow: "hidden",
    marginBottom: "8px",
  },
  aiBarFill: {
    width: "94%",
    height: "100%",
    background: "linear-gradient(90deg, #3b82f6, #00d4ff)",
    borderRadius: "2px",
    boxShadow: "0 0 8px rgba(0,212,255,0.4)",
  },
  aiStats: {
    display: "flex",
    alignItems: "baseline",
    gap: "6px",
    marginBottom: "6px",
  },
  aiStatVal: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "18px",
    fontWeight: 700,
    color: "#00d4ff",
  },
  aiStatLabel: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "9px",
    color: "#4b5e82",
    letterSpacing: "0.06em",
  },
  aiMeta: {},
  aiMetaText: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "9px",
    color: "rgba(99,179,255,0.4)",
    letterSpacing: "0.04em",
  },
  bottomSection: {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
    padding: "0 8px",
  },
  version: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 12px 0",
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "9px",
    color: "#4b5e82",
    letterSpacing: "0.06em",
  },
  versionDot: {
    fontSize: "4px",
    color: "rgba(99,179,255,0.3)",
  },
};

export default Sidebar;