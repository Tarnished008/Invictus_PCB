import { useState } from "react";
import Table from "../components/Table";

const MOCK_TRANSACTIONS = [
  { id: "TXN-7012", orderId: "ORD-1143", component: "R-10K-0402", name: "10kΩ Resistor", qty: -420, prevStock: 660, newStock: 240, timestamp: "2025-02-15 09:18", type: "deduction" },
  { id: "TXN-7011", orderId: "ORD-1143", component: "C-100N-0603", name: "100nF Cap", qty: -120, prevStock: 1320, newStock: 1200, timestamp: "2025-02-15 09:18", type: "deduction" },
  { id: "TXN-7010", orderId: "RESTOCK", component: "C-100N-0603", name: "100nF Cap", qty: +1000, prevStock: 320, newStock: 1320, timestamp: "2025-02-15 08:32", type: "restock" },
  { id: "TXN-7009", orderId: "ORD-1141", component: "IC-STM32F4", name: "STM32F4 MCU", qty: -4, prevStock: 22, newStock: 18, timestamp: "2025-02-15 07:10", type: "deduction" },
  { id: "TXN-7008", orderId: "ORD-1140", component: "CONN-USB-C", name: "USB-C Connector", qty: -3, prevStock: 98, newStock: 95, timestamp: "2025-02-14 16:45", type: "deduction" },
  { id: "TXN-7007", orderId: "ORD-1140", component: "REG-AMS1117", name: "AMS1117 3.3V", qty: -24, prevStock: 654, newStock: 630, timestamp: "2025-02-14 16:45", type: "deduction" },
  { id: "TXN-7006", orderId: "ORD-1139", component: "LED-RGB-0603", name: "RGB LED 0603", qty: -80, prevStock: 2180, newStock: 2100, timestamp: "2025-02-14 12:20", type: "deduction" },
  { id: "TXN-7005", orderId: "RESTOCK", component: "R-10K-0402", name: "10kΩ Resistor", qty: +500, prevStock: 160, newStock: 660, timestamp: "2025-02-13 14:00", type: "restock" },
];

const MONTHLY_SUMMARY = [
  { month: "Feb 2025", orders: 47, deductions: 2840, restocks: 3, highScore: ["IC-STM32F4", "R-10K-0402"] },
  { month: "Jan 2025", orders: 38, deductions: 2310, restocks: 5, highScore: ["IC-STM32F4", "CONN-USB-C"] },
  { month: "Dec 2024", orders: 52, deductions: 3120, restocks: 4, highScore: ["IC-ESP32", "R-10K-0402"] },
];

const TX_COLUMNS = [
  {
    key: "id", label: "TXN ID", width: 110,
    render: v => <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 10, color: "#94a3c8", letterSpacing: "0.06em" }}>{v}</span>,
  },
  {
    key: "orderId", label: "Order", width: 110,
    render: v => <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 10, color: v === "RESTOCK" ? "#10b981" : "#00d4ff" }}>{v}</span>,
  },
  {
    key: "component", label: "Part ID", width: 130,
    render: v => <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 11, color: "#a5c8ff", letterSpacing: "0.04em" }}>{v}</span>,
  },
  {
    key: "name", label: "Component",
    render: v => <span style={{ fontFamily: "'Syne'", fontSize: 12, fontWeight: 600, color: "#e8f0fe" }}>{v}</span>,
  },
  {
    key: "qty", label: "Change", align: "right", width: 90, sortable: true,
    render: v => (
      <span style={{ fontFamily: "'Syne'", fontSize: 13, fontWeight: 700, color: v > 0 ? "#10b981" : "#f43f5e" }}>
        {v > 0 ? `+${v}` : v}
      </span>
    ),
  },
  {
    key: "prevStock", label: "Before", align: "right", width: 80,
    render: v => <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 11, color: "#4b5e82" }}>{v.toLocaleString()}</span>,
  },
  {
    key: "newStock", label: "After", align: "right", width: 80,
    render: v => <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 11, color: "#94a3c8" }}>{v.toLocaleString()}</span>,
  },
  {
    key: "type", label: "Type", width: 100,
    render: v => (
      <span style={{
        fontFamily: "'JetBrains Mono'", fontSize: 9, fontWeight: 700, padding: "3px 8px",
        borderRadius: 99, letterSpacing: "0.12em", textTransform: "uppercase",
        background: v === "restock" ? "rgba(16,185,129,0.12)" : "rgba(59,130,246,0.12)",
        color: v === "restock" ? "#10b981" : "#3b82f6",
        border: v === "restock" ? "1px solid rgba(16,185,129,0.3)" : "1px solid rgba(59,130,246,0.3)",
      }}>{v}</span>
    ),
  },
  {
    key: "timestamp", label: "Timestamp", width: 160,
    render: v => <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 10, color: "#4b5e82", letterSpacing: "0.04em" }}>{v}</span>,
  },
];

const Reports = () => {
  const [activeReport, setActiveReport] = useState("transactions");
  const reportTypes = ["transactions", "monthly", "export"];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", animation: "fadeInUp 0.4s ease" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
            <div style={{ width: 3, height: 20, background: "linear-gradient(180deg, #f59e0b, #f97316)", borderRadius: 2 }} />
            <h1 style={{ fontFamily: "'Syne'", fontSize: "22px", fontWeight: 800, color: "#e8f0fe", letterSpacing: "0.04em" }}>
              Reports
            </h1>
          </div>
          <div style={{ fontFamily: "'JetBrains Mono'", fontSize: "11px", color: "#4b5e82", letterSpacing: "0.06em" }}>
            Transaction audit log · Monthly summaries · Export center
          </div>
        </div>
        <button style={{
          display: "flex", alignItems: "center", gap: "7px",
          padding: "10px 18px", background: "linear-gradient(135deg, rgba(245,158,11,0.1), rgba(249,115,22,0.08))",
          border: "1px solid rgba(245,158,11,0.25)", borderRadius: "8px",
          color: "#f59e0b", fontFamily: "'JetBrains Mono'", fontSize: "11px",
          fontWeight: 600, letterSpacing: "0.08em", cursor: "pointer", textTransform: "uppercase",
        }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M12 15V3m0 0L8 7m4-4l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><path d="M3 15v4a2 2 0 002 2h14a2 2 0 002-2v-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
          Export All Reports
        </button>
      </div>

      {/* Report type tabs */}
      <div style={{ display: "flex", gap: "4px", borderBottom: "1px solid rgba(99,179,255,0.08)" }}>
        {reportTypes.map(t => (
          <button key={t} style={{
            padding: "10px 20px",
            background: "transparent", border: "none",
            borderBottom: `2px solid ${activeReport === t ? "#f59e0b" : "transparent"}`,
            color: activeReport === t ? "#f59e0b" : "#4b5e82",
            fontFamily: "'JetBrains Mono'", fontSize: 11, fontWeight: 600,
            letterSpacing: "0.08em", textTransform: "uppercase", cursor: "pointer",
            transition: "all 0.2s", marginBottom: "-1px",
          }} onClick={() => setActiveReport(t)}>{t}</button>
        ))}
      </div>

      {/* Transactions tab */}
      {activeReport === "transactions" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {/* Stats row */}
          <div style={{ display: "flex", gap: "12px" }}>
            {[
              { label: "Total Transactions", val: MOCK_TRANSACTIONS.length, color: "#94a3c8" },
              { label: "Deductions", val: MOCK_TRANSACTIONS.filter(t => t.type === "deduction").length, color: "#3b82f6" },
              { label: "Restocks", val: MOCK_TRANSACTIONS.filter(t => t.type === "restock").length, color: "#10b981" },
              { label: "Total Units Changed", val: "3,281", color: "#f59e0b" },
            ].map((s, i) => (
              <div key={i} style={{ flex: 1, background: "#0c1220", border: "1px solid rgba(99,179,255,0.08)", borderRadius: 8, padding: "14px 16px" }}>
                <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 9, color: "#4b5e82", textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 6 }}>{s.label}</div>
                <div style={{ fontFamily: "'Syne'", fontSize: 22, fontWeight: 800, color: s.color }}>{s.val}</div>
              </div>
            ))}
          </div>

          <Table
            title="Transaction Audit Log"
            subtitle="Complete inventory change history, order-linked"
            columns={TX_COLUMNS}
            data={MOCK_TRANSACTIONS}
            searchable
            sortable
            maxHeight="460px"
          />
        </div>
      )}

      {/* Monthly tab */}
      {activeReport === "monthly" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {MONTHLY_SUMMARY.map((month, i) => (
            <div key={i} style={{ background: "#0c1220", border: "1px solid rgba(99,179,255,0.08)", borderRadius: 12, padding: "24px", display: "flex", gap: "32px", alignItems: "center" }}>
              {/* Month label */}
              <div style={{ minWidth: 100 }}>
                <div style={{ fontFamily: "'Syne'", fontSize: 18, fontWeight: 800, color: "#e8f0fe", marginBottom: 4 }}>{month.month}</div>
                <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 9, color: "#4b5e82", letterSpacing: "0.1em" }}>Monthly Summary</div>
              </div>

              <div style={{ width: 1, height: 50, background: "rgba(99,179,255,0.08)" }} />

              {/* Stats */}
              {[
                { label: "Orders", val: month.orders, color: "#3b82f6" },
                { label: "Deductions", val: month.deductions.toLocaleString(), color: "#f43f5e" },
                { label: "Restocks", val: month.restocks, color: "#10b981" },
              ].map((s, j) => (
                <div key={j} style={{ textAlign: "center", minWidth: 80 }}>
                  <div style={{ fontFamily: "'Syne'", fontSize: 24, fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.val}</div>
                  <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 9, color: "#4b5e82", letterSpacing: "0.1em", textTransform: "uppercase", marginTop: 4 }}>{s.label}</div>
                </div>
              ))}

              <div style={{ width: 1, height: 50, background: "rgba(99,179,255,0.08)" }} />

              {/* Top components */}
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 9, color: "#4b5e82", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>Top Score Components</div>
                <div style={{ display: "flex", gap: 6 }}>
                  {month.highScore.map((c, j) => (
                    <span key={j} style={{ fontFamily: "'JetBrains Mono'", fontSize: 10, color: "#f43f5e", background: "rgba(244,63,94,0.08)", padding: "3px 9px", borderRadius: 6, border: "1px solid rgba(244,63,94,0.2)" }}>{c}</span>
                  ))}
                </div>
              </div>

              {/* Download */}
              <button style={{ padding: "9px 16px", background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: 7, color: "#f59e0b", fontFamily: "'JetBrains Mono'", fontSize: 10, cursor: "pointer", letterSpacing: "0.08em", whiteSpace: "nowrap", textTransform: "uppercase" }}>
                Download PDF
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Export tab */}
      {activeReport === "export" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px" }}>
          {[
            { title: "Inventory Snapshot", desc: "Current stock levels, scores, and thresholds for all components", format: "Excel .xlsx", icon: "📊", color: "#10b981" },
            { title: "Transaction Log", desc: "Complete audit trail of all stock movements, linked to orders", format: "CSV .csv", icon: "📋", color: "#3b82f6" },
            { title: "Restock Report", desc: "AI-recommended restock quantities and urgency scores", format: "PDF .pdf", icon: "🤖", color: "#8b5cf6" },
            { title: "Monthly Summary", desc: "Order volume, usage trends, and performance metrics", format: "PDF .pdf", icon: "📅", color: "#f59e0b" },
            { title: "High-Score Alert List", desc: "Components with AI score > 70 requiring immediate attention", format: "Excel .xlsx", icon: "⚠️", color: "#f43f5e" },
            { title: "Component Performance", desc: "Frequency, lead time, and criticality metrics per component", format: "CSV .csv", icon: "📈", color: "#00d4ff" },
          ].map((e, i) => (
            <div key={i} style={{ background: "#0c1220", border: "1px solid rgba(99,179,255,0.08)", borderRadius: 12, padding: "20px" }}>
              <div style={{ fontSize: 28, marginBottom: 12 }}>{e.icon}</div>
              <div style={{ fontFamily: "'Syne'", fontSize: 13, fontWeight: 700, color: "#e8f0fe", marginBottom: 6 }}>{e.title}</div>
              <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 10, color: "#4b5e82", lineHeight: 1.7, marginBottom: 16 }}>{e.desc}</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 9, color: e.color, background: `${e.color}14`, padding: "3px 8px", borderRadius: 4, border: `1px solid ${e.color}30` }}>
                  {e.format}
                </span>
                <button style={{ padding: "7px 14px", background: `${e.color}12`, border: `1px solid ${e.color}30`, borderRadius: 6, color: e.color, fontFamily: "'JetBrains Mono'", fontSize: 10, cursor: "pointer", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                  Export →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Reports;