const StockCard = ({
  name = "Component",
  componentId = "C001",
  currentStock = 0,
  safetyThreshold = 0,
  stockScore = 0,
  trend = "stable",       // "up" | "down" | "stable"
  frequency = 0,
  unit = "pcs",
  onClick,
}) => {
  const stockPercent = Math.min(100, Math.round((currentStock / (safetyThreshold * 2 || 1)) * 100));
  const isCritical = currentStock < safetyThreshold;
  const isLow = currentStock < safetyThreshold * 1.5;

  const scoreColor =
    stockScore >= 80 ? "#f43f5e" :
    stockScore >= 55 ? "#f59e0b" :
    "#10b981";

  const stockColor =
    isCritical ? "#f43f5e" :
    isLow ? "#f59e0b" :
    "#10b981";

  const trendIcon = trend === "up" ? "↑" : trend === "down" ? "↓" : "→";
  const trendColor = trend === "up" ? "#10b981" : trend === "down" ? "#f43f5e" : "#94a3c8";

  const status = isCritical ? "CRITICAL" : isLow ? "LOW" : "OK";
  const statusStyle = isCritical
    ? { bg: "rgba(244,63,94,0.12)", color: "#f43f5e", border: "rgba(244,63,94,0.3)" }
    : isLow
    ? { bg: "rgba(245,158,11,0.12)", color: "#f59e0b", border: "rgba(245,158,11,0.3)" }
    : { bg: "rgba(16,185,129,0.12)", color: "#10b981", border: "rgba(16,185,129,0.3)" };

  return (
    <div style={{ ...styles.card, borderColor: isCritical ? "rgba(244,63,94,0.25)" : "rgba(99,179,255,0.08)" }} onClick={onClick}>
      {/* Critical pulse overlay */}
      {isCritical && <div style={styles.criticalPulse} />}

      {/* Header */}
      <div style={styles.header}>
        <div>
          <div style={styles.name}>{name}</div>
          <div style={styles.id}>{componentId}</div>
        </div>
        <div style={{
          ...styles.statusBadge,
          background: statusStyle.bg,
          color: statusStyle.color,
          border: `1px solid ${statusStyle.border}`,
        }}>
          {status}
        </div>
      </div>

      {/* Stock value */}
      <div style={styles.stockRow}>
        <div>
          <div style={styles.stockValue}>
            <span style={{ color: stockColor, fontFamily: "'Syne', sans-serif", fontSize: "28px", fontWeight: 700, lineHeight: 1 }}>
              {currentStock.toLocaleString()}
            </span>
            <span style={styles.unit}>{unit}</span>
          </div>
          <div style={styles.threshold}>
            threshold: <span style={{ color: "#94a3c8" }}>{safetyThreshold}</span>
          </div>
        </div>
        <div style={styles.trendBadge}>
          <span style={{ color: trendColor, fontSize: "18px", lineHeight: 1 }}>{trendIcon}</span>
          <span style={{ color: trendColor, fontFamily: "'JetBrains Mono'", fontSize: "10px" }}>
            {trend}
          </span>
        </div>
      </div>

      {/* Stock bar */}
      <div style={styles.barTrack}>
        <div style={{
          ...styles.barFill,
          width: `${stockPercent}%`,
          background: `linear-gradient(90deg, ${stockColor}88, ${stockColor})`,
          boxShadow: `0 0 8px ${stockColor}44`,
        }} />
        {/* Threshold marker */}
        <div style={{
          ...styles.thresholdMarker,
          left: "50%",
        }} />
      </div>
      <div style={styles.barLabels}>
        <span>0</span>
        <span style={{ color: "#4b5e82" }}>safe zone →</span>
        <span>{(safetyThreshold * 2).toLocaleString()}</span>
      </div>

      {/* AI Score */}
      <div style={styles.scoreSection}>
        <div style={styles.scoreLabel}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" style={{ opacity: 0.7 }}>
            <path d="M12 2L2 7l10 5 10-5-10-5z" stroke={scoreColor} strokeWidth="2" strokeLinejoin="round"/>
          </svg>
          <span>AI Stock Score</span>
        </div>
        <div style={styles.scoreTrack}>
          <div style={{
            ...styles.scoreFill,
            width: `${stockScore}%`,
            background: `linear-gradient(90deg, ${scoreColor}66, ${scoreColor})`,
          }} />
        </div>
        <div style={styles.scoreValue}>
          <span style={{ color: scoreColor, fontFamily: "'Syne', sans-serif", fontSize: "16px", fontWeight: 700 }}>
            {stockScore}
          </span>
          <span style={{ color: "#4b5e82", fontSize: "10px" }}>/100</span>
          <span style={{ color: "#4b5e82", fontSize: "9px", marginLeft: "8px" }}>
            freq: {frequency}×/mo
          </span>
        </div>
      </div>
    </div>
  );
};

const styles = {
  card: {
    position: "relative",
    background: "#0c1220",
    border: "1px solid rgba(99,179,255,0.08)",
    borderRadius: "12px",
    padding: "18px",
    cursor: "pointer",
    transition: "border-color 0.3s, transform 0.2s, box-shadow 0.3s",
    overflow: "hidden",
    boxShadow: "0 4px 24px rgba(0,0,0,0.5)",
  },
  criticalPulse: {
    position: "absolute",
    inset: 0,
    background: "radial-gradient(ellipse at top right, rgba(244,63,94,0.06), transparent 70%)",
    pointerEvents: "none",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "14px",
  },
  name: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "14px",
    fontWeight: 700,
    color: "#e8f0fe",
    letterSpacing: "0.04em",
    marginBottom: "2px",
  },
  id: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "10px",
    color: "#4b5e82",
    letterSpacing: "0.1em",
  },
  statusBadge: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "9px",
    fontWeight: 700,
    letterSpacing: "0.12em",
    padding: "3px 8px",
    borderRadius: "99px",
    textTransform: "uppercase",
  },
  stockRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: "12px",
  },
  stockValue: {
    display: "flex",
    alignItems: "baseline",
    gap: "4px",
    marginBottom: "2px",
  },
  unit: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "11px",
    color: "#4b5e82",
  },
  threshold: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "10px",
    color: "#4b5e82",
  },
  trendBadge: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "2px",
    padding: "6px 10px",
    background: "rgba(99,179,255,0.04)",
    border: "1px solid rgba(99,179,255,0.08)",
    borderRadius: "8px",
  },
  barTrack: {
    position: "relative",
    height: "4px",
    background: "rgba(99,179,255,0.08)",
    borderRadius: "2px",
    overflow: "visible",
    marginBottom: "4px",
  },
  barFill: {
    height: "100%",
    borderRadius: "2px",
    transition: "width 0.6s ease",
  },
  thresholdMarker: {
    position: "absolute",
    top: "-3px",
    width: "1px",
    height: "10px",
    background: "rgba(245,158,11,0.6)",
  },
  barLabels: {
    display: "flex",
    justifyContent: "space-between",
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "9px",
    color: "#4b5e82",
    marginBottom: "14px",
  },
  scoreSection: {
    background: "rgba(99,179,255,0.03)",
    border: "1px solid rgba(99,179,255,0.07)",
    borderRadius: "8px",
    padding: "10px",
  },
  scoreLabel: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "9px",
    fontWeight: 600,
    color: "#4b5e82",
    letterSpacing: "0.1em",
    textTransform: "uppercase",
    marginBottom: "8px",
  },
  scoreTrack: {
    height: "3px",
    background: "rgba(99,179,255,0.08)",
    borderRadius: "2px",
    overflow: "hidden",
    marginBottom: "6px",
  },
  scoreFill: {
    height: "100%",
    borderRadius: "2px",
    transition: "width 0.6s ease",
  },
  scoreValue: {
    display: "flex",
    alignItems: "baseline",
    gap: "0",
  },
};

export default StockCard;