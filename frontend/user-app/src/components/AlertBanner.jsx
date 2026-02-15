import { useState } from "react";

const ICONS = {
  critical: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      <line x1="12" y1="9" x2="12" y2="13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="12" y1="17" x2="12.01" y2="17" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  ),
  warning: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5"/>
      <line x1="12" y1="8" x2="12" y2="12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="12" y1="16" x2="12.01" y2="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  ),
  success: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M22 11.08V12a10 10 0 11-5.93-9.14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <polyline points="22 4 12 14.01 9 11.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  info: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5"/>
      <line x1="12" y1="16" x2="12" y2="12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <line x1="12" y1="8" x2="12.01" y2="8" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  ),
  ai: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M12 2L2 7l10 5 10-5-10-5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      <path d="M2 17l10 5 10-5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      <path d="M2 12l10 5 10-5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" opacity="0.5"/>
    </svg>
  ),
};

const THEMES = {
  critical: {
    bg: "rgba(244,63,94,0.08)",
    border: "rgba(244,63,94,0.25)",
    iconColor: "#f43f5e",
    titleColor: "#f43f5e",
    msgColor: "#fca5a5",
    glowColor: "rgba(244,63,94,0.15)",
    label: "CRITICAL",
  },
  warning: {
    bg: "rgba(245,158,11,0.08)",
    border: "rgba(245,158,11,0.25)",
    iconColor: "#f59e0b",
    titleColor: "#f59e0b",
    msgColor: "#fcd34d",
    glowColor: "rgba(245,158,11,0.12)",
    label: "WARNING",
  },
  success: {
    bg: "rgba(16,185,129,0.08)",
    border: "rgba(16,185,129,0.25)",
    iconColor: "#10b981",
    titleColor: "#10b981",
    msgColor: "#6ee7b7",
    glowColor: "rgba(16,185,129,0.12)",
    label: "SUCCESS",
  },
  info: {
    bg: "rgba(59,130,246,0.08)",
    border: "rgba(59,130,246,0.25)",
    iconColor: "#3b82f6",
    titleColor: "#60a5fa",
    msgColor: "#93c5fd",
    glowColor: "rgba(59,130,246,0.1)",
    label: "INFO",
  },
  ai: {
    bg: "rgba(99,102,241,0.08)",
    border: "rgba(99,102,241,0.25)",
    iconColor: "#8b5cf6",
    titleColor: "#a78bfa",
    msgColor: "#c4b5fd",
    glowColor: "rgba(99,102,241,0.12)",
    label: "AI INSIGHT",
  },
};

const AlertBanner = ({
  type = "info",
  title,
  message,
  component,
  timestamp,
  dismissible = true,
  action,
  onAction,
  persistent = false,
}) => {
  const [dismissed, setDismissed] = useState(false);
  const theme = THEMES[type] || THEMES.info;

  if (dismissed) return null;

  return (
    <div style={{
      ...styles.banner,
      background: theme.bg,
      borderLeft: `3px solid ${theme.iconColor}`,
      border: `1px solid ${theme.border}`,
      borderLeftWidth: "3px",
      boxShadow: `inset 0 0 30px ${theme.glowColor}, 0 2px 8px rgba(0,0,0,0.4)`,
    }}>
      {/* Glow effect */}
      <div style={{
        position: "absolute",
        left: 0,
        top: 0,
        bottom: 0,
        width: "60px",
        background: `linear-gradient(90deg, ${theme.glowColor}, transparent)`,
        pointerEvents: "none",
      }} />

      {/* Icon */}
      <div style={{ ...styles.iconWrap, color: theme.iconColor }}>
        {ICONS[type]}
      </div>

      {/* Content */}
      <div style={styles.content}>
        <div style={styles.topRow}>
          <span style={{ ...styles.typeLabel, color: theme.iconColor }}>
            {theme.label}
          </span>
          {component && (
            <>
              <span style={styles.topSep}>›</span>
              <span style={styles.componentTag}>{component}</span>
            </>
          )}
          {timestamp && (
            <span style={styles.timestamp}>{timestamp}</span>
          )}
        </div>

        {title && (
          <div style={{ ...styles.title, color: theme.titleColor }}>{title}</div>
        )}
        {message && (
          <div style={{ ...styles.message, color: theme.msgColor }}>{message}</div>
        )}
      </div>

      {/* Actions */}
      <div style={styles.actions}>
        {action && (
          <button
            style={{ ...styles.actionBtn, color: theme.iconColor, borderColor: theme.border }}
            onClick={onAction}
          >
            {action}
          </button>
        )}
        {dismissible && !persistent && (
          <button style={styles.dismissBtn} onClick={() => setDismissed(true)}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <line x1="18" y1="6" x2="6" y2="18" stroke="#4b5e82" strokeWidth="2" strokeLinecap="round"/>
              <line x1="6" y1="6" x2="18" y2="18" stroke="#4b5e82" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};

const styles = {
  banner: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px 16px",
    borderRadius: "8px",
    overflow: "hidden",
    animation: "fadeInUp 0.3s ease",
  },
  iconWrap: {
    flexShrink: 0,
    width: "32px",
    height: "32px",
    borderRadius: "6px",
    background: "rgba(99,179,255,0.05)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    zIndex: 1,
  },
  content: {
    flex: 1,
    position: "relative",
    zIndex: 1,
    minWidth: 0,
  },
  topRow: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    marginBottom: "4px",
    flexWrap: "wrap",
  },
  typeLabel: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "9px",
    fontWeight: 700,
    letterSpacing: "0.14em",
  },
  topSep: {
    color: "#4b5e82",
    fontSize: "10px",
  },
  componentTag: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "10px",
    color: "#94a3c8",
    background: "rgba(99,179,255,0.06)",
    padding: "1px 6px",
    borderRadius: "4px",
    border: "1px solid rgba(99,179,255,0.1)",
  },
  timestamp: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "9px",
    color: "#4b5e82",
    marginLeft: "auto",
  },
  title: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "13px",
    fontWeight: 700,
    letterSpacing: "0.02em",
    marginBottom: "2px",
  },
  message: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "11px",
    lineHeight: 1.6,
  },
  actions: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flexShrink: 0,
    position: "relative",
    zIndex: 1,
  },
  actionBtn: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "10px",
    fontWeight: 600,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    background: "transparent",
    border: "1px solid",
    borderRadius: "5px",
    padding: "5px 10px",
    cursor: "pointer",
    transition: "all 0.2s",
  },
  dismissBtn: {
    background: "transparent",
    border: "none",
    cursor: "pointer",
    padding: "4px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "4px",
    transition: "background 0.2s",
  },
};

export default AlertBanner;