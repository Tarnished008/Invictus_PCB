import { useState } from "react";

/* ── Mini bar chart ── */
const BarChart = ({ data, color = "#00d4ff", height = 80 }) => {
  const max = Math.max(...data.map(d => d.value));
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: "4px", height }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          <div style={{
            width: "100%",
            height: `${(d.value / max) * (height - 20)}px`,
            background: `linear-gradient(180deg, ${color}, ${color}44)`,
            borderRadius: "3px 3px 0 0",
            boxShadow: `0 0 6px ${color}44`,
            minHeight: 3,
            transition: "height 0.5s ease",
          }} />
          <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 9, color: "#4b5e82", whiteSpace: "nowrap" }}>{d.label}</span>
        </div>
      ))}
    </div>
  );
};

/* ── Sparkline ── */
const Sparkline = ({ data, color = "#00d4ff", width = 120, height = 36 }) => {
  if (!data.length) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((v - min) / range) * (height - 6) - 3;
    return `${x},${y}`;
  }).join(" ");
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none">
      <defs>
        <linearGradient id={`sg-${color.replace("#","")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3"/>
          <stop offset="100%" stopColor={color} stopOpacity="0"/>
        </linearGradient>
      </defs>
      <polyline points={pts} stroke={color} strokeWidth="1.5" fill="none" strokeLinejoin="round"/>
    </svg>
  );
};

const TREND_DATA = [
  { label: "Jan", value: 920 }, { label: "Feb", value: 1100 }, { label: "Mar", value: 980 },
  { label: "Apr", value: 1340 }, { label: "May", value: 1180 }, { label: "Jun", value: 1520 },
  { label: "Jul", value: 1420 }, { label: "Aug", value: 1690 },
];

const TOP_COMPONENTS = [
  { id: "R-10K-0402", name: "10kΩ Resistor", usage: 342, trend: [10,18,12,22,30,34,31,28,34], color: "#3b82f6" },
  { id: "C-100N-0603", name: "100nF Cap", usage: 287, trend: [14,18,20,24,22,28,26,27,28], color: "#00d4ff" },
  { id: "IC-STM32F4", name: "STM32F4 MCU", usage: 143, trend: [8,10,9,12,10,13,11,12,12], color: "#f43f5e" },
  { id: "CONN-USB-C", name: "USB-C Connector", usage: 128, trend: [6,8,10,9,12,14,13,15,15], color: "#f59e0b" },
  { id: "REG-AMS1117", name: "AMS1117 3.3V", usage: 104, trend: [8,9,8,11,10,12,9,10,10], color: "#8b5cf6" },
];

const SCORE_DIST = [
  { label: "0–20", value: 4, color: "#10b981" },
  { label: "21–40", value: 3, color: "#3b82f6" },
  { label: "41–60", value: 2, color: "#f59e0b" },
  { label: "61–80", value: 1, color: "#f97316" },
  { label: "81–100", value: 3, color: "#f43f5e" },
];

const AI_INSIGHTS = [
  { component: "IC-STM32F4", risk: "HIGH", message: "Predicted shortage in 4 days. Current consumption rate exceeds restock lead time.", recommended: 100, scoreImpact: "+12" },
  { component: "R-10K-0402", risk: "MEDIUM", message: "Usage frequency trending up 18% MoM. Consider 3× restock quantity.", recommended: 2000, scoreImpact: "+7" },
  { component: "CONN-USB-C", risk: "HIGH", message: "Stock near threshold. High-demand component with 12-day lead time.", recommended: 200, scoreImpact: "+9" },
];

const RISK_STYLES = {
  HIGH: { bg: "rgba(244,63,94,0.1)", color: "#f43f5e", border: "rgba(244,63,94,0.25)" },
  MEDIUM: { bg: "rgba(245,158,11,0.1)", color: "#f59e0b", border: "rgba(245,158,11,0.25)" },
  LOW: { bg: "rgba(16,185,129,0.1)", color: "#10b981", border: "rgba(16,185,129,0.25)" },
};

const Analytics = () => {
  const [activeTab, setActiveTab] = useState("consumption");
  const tabs = ["consumption", "scores", "ai insights"];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", animation: "fadeInUp 0.4s ease" }}>
      {/* Header */}
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
          <div style={{ width: 3, height: 20, background: "linear-gradient(180deg, #8b5cf6, #6366f1)", borderRadius: 2 }} />
          <h1 style={{ fontFamily: "'Syne'", fontSize: "22px", fontWeight: 800, color: "#e8f0fe", letterSpacing: "0.04em" }}>
            Analytics
          </h1>
        </div>
        <div style={{ fontFamily: "'JetBrains Mono'", fontSize: "11px", color: "#4b5e82", letterSpacing: "0.06em" }}>
          Consumption trends · AI stock insights · Component performance
        </div>
      </div>

      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "14px" }}>
        {[
          { label: "Orders This Month", val: "143", sub: "↑ 12% vs last month", color: "#3b82f6", spark: [80,90,75,110,95,130,120,143] },
          { label: "Components Deducted", val: "8,420", sub: "across all orders", color: "#00d4ff", spark: [600,750,680,800,720,900,860,880] },
          { label: "Restocks Triggered", val: "7", sub: "by AI engine", color: "#f59e0b", spark: [2,3,2,4,3,5,4,7] },
          { label: "Avg Score This Week", val: "62.4", sub: "↑ 4.2 from last week", color: "#8b5cf6", spark: [55,58,56,60,58,63,61,62] },
        ].map((k, i) => (
          <div key={i} style={{ background: "#0c1220", border: "1px solid rgba(99,179,255,0.08)", borderRadius: 12, padding: "18px" }}>
            <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 9, color: "#4b5e82", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 10 }}>{k.label}</div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
              <div>
                <div style={{ fontFamily: "'Syne'", fontSize: 26, fontWeight: 800, color: k.color, lineHeight: 1 }}>{k.val}</div>
                <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 10, color: "#4b5e82", marginTop: 4 }}>{k.sub}</div>
              </div>
              <Sparkline data={k.spark} color={k.color} />
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "4px", borderBottom: "1px solid rgba(99,179,255,0.08)", paddingBottom: "0" }}>
        {tabs.map(t => (
          <button key={t} style={{
            padding: "10px 18px",
            background: "transparent", border: "none",
            borderBottom: `2px solid ${activeTab === t ? "#00d4ff" : "transparent"}`,
            color: activeTab === t ? "#00d4ff" : "#4b5e82",
            fontFamily: "'JetBrains Mono'", fontSize: 11, fontWeight: 600,
            letterSpacing: "0.08em", textTransform: "uppercase", cursor: "pointer",
            transition: "all 0.2s", marginBottom: "-1px",
          }} onClick={() => setActiveTab(t)}>{t}</button>
        ))}
      </div>

      {/* Tab: Consumption */}
      {activeTab === "consumption" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
          {/* Monthly orders */}
          <div style={{ background: "#0c1220", border: "1px solid rgba(99,179,255,0.08)", borderRadius: 12, padding: "20px" }}>
            <div style={{ fontFamily: "'Syne'", fontSize: 13, fontWeight: 700, color: "#e8f0fe", marginBottom: 4 }}>Monthly Order Volume</div>
            <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 10, color: "#4b5e82", marginBottom: 20 }}>Total components deducted per month</div>
            <BarChart data={TREND_DATA} color="#3b82f6" height={120} />
          </div>

          {/* Top components */}
          <div style={{ background: "#0c1220", border: "1px solid rgba(99,179,255,0.08)", borderRadius: 12, padding: "20px" }}>
            <div style={{ fontFamily: "'Syne'", fontSize: 13, fontWeight: 700, color: "#e8f0fe", marginBottom: 4 }}>Most Used Components</div>
            <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 10, color: "#4b5e82", marginBottom: 16 }}>Cumulative usage this year</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {TOP_COMPONENTS.map((c, i) => {
                const pct = Math.round((c.usage / TOP_COMPONENTS[0].usage) * 100);
                return (
                  <div key={i}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 10, color: "#4b5e82", width: 16 }}>#{i+1}</span>
                        <span style={{ fontFamily: "'Syne'", fontSize: 12, fontWeight: 600, color: "#e8f0fe" }}>{c.name}</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <Sparkline data={c.trend} color={c.color} width={60} height={24} />
                        <span style={{ fontFamily: "'Syne'", fontSize: 14, fontWeight: 700, color: c.color }}>{c.usage}</span>
                      </div>
                    </div>
                    <div style={{ height: 3, background: "rgba(99,179,255,0.06)", borderRadius: 2, overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${pct}%`, background: `linear-gradient(90deg, ${c.color}66, ${c.color})`, borderRadius: 2 }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab: Scores */}
      {activeTab === "scores" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
          <div style={{ background: "#0c1220", border: "1px solid rgba(99,179,255,0.08)", borderRadius: 12, padding: "20px" }}>
            <div style={{ fontFamily: "'Syne'", fontSize: 13, fontWeight: 700, color: "#e8f0fe", marginBottom: 4 }}>AI Score Distribution</div>
            <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 10, color: "#4b5e82", marginBottom: 20 }}>Components by risk band</div>
            <BarChart data={SCORE_DIST.map(s => ({ label: s.label, value: s.value }))} color="#8b5cf6" height={100} />
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginTop: 12 }}>
              {SCORE_DIST.map(s => (
                <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <div style={{ width: 8, height: 8, borderRadius: 2, background: s.color }} />
                  <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 9, color: "#4b5e82" }}>{s.label}: {s.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ background: "#0c1220", border: "1px solid rgba(99,179,255,0.08)", borderRadius: 12, padding: "20px" }}>
            <div style={{ fontFamily: "'Syne'", fontSize: 13, fontWeight: 700, color: "#e8f0fe", marginBottom: 4 }}>Score Factors</div>
            <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 10, color: "#4b5e82", marginBottom: 16 }}>AI weighting per dimension</div>
            {[
              { factor: "Frequency of Use", weight: 40, color: "#3b82f6" },
              { factor: "Lead Time", weight: 25, color: "#f59e0b" },
              { factor: "Criticality", weight: 25, color: "#f43f5e" },
              { factor: "Stock Margin", weight: 10, color: "#10b981" },
            ].map((f, i) => (
              <div key={i} style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 11, color: "#94a3c8" }}>{f.factor}</span>
                  <span style={{ fontFamily: "'Syne'", fontSize: 13, fontWeight: 700, color: f.color }}>{f.weight}%</span>
                </div>
                <div style={{ height: 4, background: "rgba(99,179,255,0.06)", borderRadius: 2, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${f.weight}%`, background: `linear-gradient(90deg, ${f.color}66, ${f.color})`, borderRadius: 2 }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: AI Insights */}
      {activeTab === "ai insights" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "12px 16px", background: "rgba(99,102,241,0.06)", border: "1px solid rgba(99,102,241,0.15)", borderRadius: 8 }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#8b5cf6", boxShadow: "0 0 8px #8b5cf6" }} />
            <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 10, color: "#a78bfa", letterSpacing: "0.08em" }}>
              DigitalOcean Gradient AI · Last inference: 14 minutes ago
            </span>
          </div>
          {AI_INSIGHTS.map((ins, i) => {
            const rs = RISK_STYLES[ins.risk];
            return (
              <div key={i} style={{ background: "#0c1220", border: "1px solid rgba(99,179,255,0.08)", borderRadius: 12, padding: "20px", display: "flex", gap: "20px", alignItems: "flex-start" }}>
                <div style={{ width: 36, height: 36, borderRadius: 8, background: rs.bg, border: `1px solid ${rs.border}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 2L2 7l10 5 10-5-10-5z" stroke={rs.color} strokeWidth="1.5" strokeLinejoin="round"/></svg>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", gap: "10px", alignItems: "center", marginBottom: 6 }}>
                    <span style={{ fontFamily: "'Syne'", fontSize: 14, fontWeight: 700, color: "#e8f0fe" }}>{ins.component}</span>
                    <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 9, fontWeight: 700, padding: "2px 8px", borderRadius: 99, background: rs.bg, color: rs.color, border: `1px solid ${rs.border}`, letterSpacing: "0.12em" }}>
                      {ins.risk} RISK
                    </span>
                    <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 10, color: "#10b981", marginLeft: "auto" }}>
                      Score impact: {ins.scoreImpact}
                    </span>
                  </div>
                  <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 11, color: "#94a3c8", lineHeight: 1.7, marginBottom: 10 }}>{ins.message}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                    <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 10, color: "#4b5e82" }}>
                      Recommended reorder: <span style={{ color: "#e8f0fe", fontWeight: 600 }}>{ins.recommended} units</span>
                    </div>
                    <button style={{ padding: "6px 14px", background: "rgba(0,212,255,0.07)", border: "1px solid rgba(0,212,255,0.2)", borderRadius: 6, color: "#00d4ff", fontFamily: "'JetBrains Mono'", fontSize: 10, cursor: "pointer", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                      Generate PO →
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Analytics;