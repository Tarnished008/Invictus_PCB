import { useState } from "react";
import StockCard from "../components/StockCard";
import AlertBanner from "../components/AlertBanner";

const MOCK_METRICS = [
  { label: "Total Components", value: "1,284", sub: "+12 this week", icon: "box", color: "#3b82f6", delta: "up" },
  { label: "Low Stock Alerts", value: "7", sub: "3 critical", icon: "alert", color: "#f43f5e", delta: "up" },
  { label: "Orders Processed", value: "143", sub: "this month", icon: "order", color: "#10b981", delta: "up" },
  { label: "AI Score Avg", value: "62.4", sub: "↑ 4.2 from last week", icon: "ai", color: "#8b5cf6", delta: "up" },
];

const MOCK_CARDS = [
  { name: "10kΩ Resistor", componentId: "R-10K-0402", currentStock: 240, safetyThreshold: 500, stockScore: 89, trend: "down", frequency: 34 },
  { name: "100nF Capacitor", componentId: "C-100N-0603", currentStock: 1200, safetyThreshold: 800, stockScore: 42, trend: "stable", frequency: 28 },
  { name: "STM32F4 MCU", componentId: "IC-STM32F4", currentStock: 18, safetyThreshold: 50, stockScore: 95, trend: "down", frequency: 12 },
  { name: "AMS1117-3.3V", componentId: "REG-AMS1117", currentStock: 630, safetyThreshold: 300, stockScore: 30, trend: "up", frequency: 19 },
];

const MOCK_ALERTS = [
  { id: 1, type: "critical", title: "Critical Stock Level", message: "STM32F4 MCU is below safety threshold. Restock immediately to avoid production halt.", component: "IC-STM32F4", timestamp: "2m ago" },
  { id: 2, type: "ai", title: "AI Restock Recommendation", message: "10kΩ Resistor consumption trend indicates shortage in ~6 days. Recommended reorder: 2,000 units.", component: "R-10K-0402", timestamp: "14m ago" },
  { id: 3, type: "success", title: "Order #ORD-1142 Processed", message: "BOM extracted successfully. 12 components deducted from inventory. All stock levels valid.", component: "ORD-1142", timestamp: "1h ago" },
];

const MOCK_ACTIVITY = [
  { time: "09:42", event: "Order #1143 submitted", detail: "Gerber + BOM uploaded", status: "processing" },
  { time: "09:18", event: "Stock deduction: R-10K-0402", detail: "−420 units", status: "success" },
  { time: "08:55", event: "AI score update", detail: "14 components rescored", status: "ai" },
  { time: "08:32", event: "Restock received: C-100N-0603", detail: "+1000 units", status: "success" },
  { time: "07:50", event: "Low stock alert triggered", detail: "IC-STM32F4 < threshold", status: "warning" },
  { time: "07:10", event: "Order #1141 completed", detail: "6 components deducted", status: "success" },
];

const MetricCard = ({ label, value, sub, icon, color, delta }) => {
  const [hov, setHov] = useState(false);
  const icons = {
    box: <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M21 8l-9-5-9 5v8l9 5 9-5V8z" stroke={color} strokeWidth="1.5" strokeLinejoin="round"/><path d="M12 13V3" stroke={color} strokeWidth="1.5" opacity="0.5"/></svg>,
    alert: <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke={color} strokeWidth="1.5"/><line x1="12" y1="9" x2="12" y2="13" stroke={color} strokeWidth="1.5" strokeLinecap="round"/><line x1="12" y1="17" x2="12.01" y2="17" stroke={color} strokeWidth="2" strokeLinecap="round"/></svg>,
    order: <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><polyline points="20 7 12 3 4 7" stroke={color} strokeWidth="1.5" strokeLinejoin="round"/><path d="M20 7v10l-8 4-8-4V7" stroke={color} strokeWidth="1.5" strokeLinejoin="round"/><polyline points="12 3 12 17" stroke={color} strokeWidth="1.5" strokeLinejoin="round" opacity="0.5"/></svg>,
    ai: <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2L2 7l10 5 10-5-10-5z" stroke={color} strokeWidth="1.5" strokeLinejoin="round"/><path d="M2 17l10 5 10-5" stroke={color} strokeWidth="1.5" strokeLinejoin="round"/><path d="M2 12l10 5 10-5" stroke={color} strokeWidth="1.5" strokeLinejoin="round" opacity="0.5"/></svg>,
  };
  return (
    <div
      style={{
        background: "#0c1220",
        border: `1px solid ${hov ? `${color}33` : "rgba(99,179,255,0.08)"}`,
        borderRadius: "12px",
        padding: "20px",
        transition: "all 0.25s",
        boxShadow: hov ? `0 0 24px ${color}18` : "0 4px 16px rgba(0,0,0,0.4)",
        cursor: "default",
      }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px" }}>
        <div style={{ width: 38, height: 38, borderRadius: 9, background: `${color}14`, border: `1px solid ${color}30`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {icons[icon]}
        </div>
        <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 9, color: "#4b5e82", letterSpacing: "0.1em", textTransform: "uppercase" }}>
          {label}
        </span>
      </div>
      <div style={{ fontFamily: "'Syne'", fontSize: 32, fontWeight: 800, color: "#e8f0fe", lineHeight: 1, marginBottom: 6 }}>
        {value}
      </div>
      <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 10, color: delta === "up" ? (icon === "alert" ? "#f43f5e" : "#10b981") : "#4b5e82" }}>
        {sub}
      </div>
    </div>
  );
};

const ActivityItem = ({ time, event, detail, status }) => {
  const dot = status === "success" ? "#10b981" : status === "warning" ? "#f59e0b" : status === "ai" ? "#8b5cf6" : "#3b82f6";
  return (
    <div style={{ display: "flex", gap: "12px", alignItems: "flex-start", padding: "10px 0", borderBottom: "1px solid rgba(99,179,255,0.04)" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, paddingTop: 3 }}>
        <div style={{ width: 7, height: 7, borderRadius: "50%", background: dot, boxShadow: `0 0 6px ${dot}88`, flexShrink: 0 }} />
        <div style={{ width: 1, height: 20, background: "rgba(99,179,255,0.06)" }} />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: "'Syne'", fontSize: 12, fontWeight: 600, color: "#e8f0fe", marginBottom: 2 }}>{event}</div>
        <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 10, color: "#4b5e82" }}>{detail}</div>
      </div>
      <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 10, color: "#4b5e82", flexShrink: 0 }}>{time}</div>
    </div>
  );
};

const Dashboard = () => {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", animation: "fadeInUp 0.4s ease" }}>
      {/* Page header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
            <div style={{ width: 3, height: 20, background: "linear-gradient(180deg, #00d4ff, #3b82f6)", borderRadius: 2 }} />
            <h1 style={{ fontFamily: "'Syne'", fontSize: "22px", fontWeight: 800, color: "#e8f0fe", letterSpacing: "0.04em" }}>
              Dashboard
            </h1>
          </div>
          <div style={{ fontFamily: "'JetBrains Mono'", fontSize: "11px", color: "#4b5e82", letterSpacing: "0.06em" }}>
            Real-time PCB inventory overview · Live stock intelligence
          </div>
        </div>
        <div style={{ fontFamily: "'JetBrains Mono'", fontSize: "10px", color: "#4b5e82", textAlign: "right" }}>
          <div style={{ color: "#94a3c8", marginBottom: 2 }}>LAST SYNC</div>
          <div>just now</div>
        </div>
      </div>

      {/* Alerts */}
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        {MOCK_ALERTS.map((a) => (
          <AlertBanner
            key={a.id}
            type={a.type}
            title={a.title}
            message={a.message}
            component={a.component}
            timestamp={a.timestamp}
          />
        ))}
      </div>

      {/* Metrics */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px" }}>
        {MOCK_METRICS.map((m, i) => <MetricCard key={i} {...m} />)}
      </div>

      {/* Stock cards + Activity */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "20px" }}>
        {/* Stock cards */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
            <div style={{ fontFamily: "'Syne'", fontSize: "14px", fontWeight: 700, color: "#e8f0fe" }}>
              High-Priority Components
            </div>
            <span style={{ fontFamily: "'JetBrains Mono'", fontSize: "9px", color: "#00d4ff", letterSpacing: "0.1em", cursor: "pointer" }}>
              VIEW ALL →
            </span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "14px" }}>
            {MOCK_CARDS.map((c, i) => <StockCard key={i} {...c} />)}
          </div>
        </div>

        {/* Activity feed */}
        <div style={{ background: "#0c1220", border: "1px solid rgba(99,179,255,0.08)", borderRadius: "12px", padding: "20px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#00d4ff", boxShadow: "0 0 6px #00d4ff" }} />
            <div style={{ fontFamily: "'Syne'", fontSize: "13px", fontWeight: 700, color: "#e8f0fe" }}>Live Activity</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {MOCK_ACTIVITY.map((a, i) => <ActivityItem key={i} {...a} />)}
          </div>
        </div>
      </div>

      {/* System summary bar */}
      <div style={{
        display: "flex", alignItems: "center", gap: "24px",
        background: "rgba(99,179,255,0.03)", border: "1px solid rgba(99,179,255,0.07)",
        borderRadius: "8px", padding: "12px 20px",
      }}>
        {[
          { label: "PostgreSQL", val: "Connected", color: "#10b981" },
          { label: "Gradient AI", val: "Active", color: "#8b5cf6" },
          { label: "BOM Parser", val: "Idle", color: "#3b82f6" },
          { label: "Transactions Today", val: "47", color: "#f59e0b" },
          { label: "Orders Pending", val: "3", color: "#94a3c8" },
        ].map((s, i) => (
          <div key={i} style={{ display: "flex", align: "center", gap: "8px" }}>
            {i > 0 && <div style={{ width: 1, height: 20, background: "rgba(99,179,255,0.08)", marginRight: 16 }} />}
            <div>
              <div style={{ fontFamily: "'JetBrains Mono'", fontSize: "9px", color: "#4b5e82", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 2 }}>{s.label}</div>
              <div style={{ fontFamily: "'Syne'", fontSize: "13px", fontWeight: 700, color: s.color }}>{s.val}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;