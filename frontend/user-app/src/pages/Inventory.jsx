import { useState } from "react";
import Table from "../components/Table";
import AlertBanner from "../components/AlertBanner";
import StockCard from "../components/StockCard";

const MOCK_INVENTORY = [
  { id: "R-10K-0402", name: "10kΩ Resistor 0402", category: "Passive", currentStock: 240, safetyThreshold: 500, stockScore: 89, leadTime: "7 days", frequency: 34, status: "critical" },
  { id: "R-100R-0402", name: "100Ω Resistor 0402", category: "Passive", currentStock: 1850, safetyThreshold: 600, stockScore: 28, leadTime: "5 days", frequency: 14, status: "ok" },
  { id: "C-100N-0603", name: "100nF Cap 0603", category: "Passive", currentStock: 1200, safetyThreshold: 800, stockScore: 42, leadTime: "4 days", frequency: 28, status: "ok" },
  { id: "C-10U-0805", name: "10µF Cap 0805", category: "Passive", currentStock: 380, safetyThreshold: 300, stockScore: 55, leadTime: "4 days", frequency: 21, status: "low" },
  { id: "IC-STM32F4", name: "STM32F4 MCU", category: "IC", currentStock: 18, safetyThreshold: 50, stockScore: 95, leadTime: "21 days", frequency: 12, status: "critical" },
  { id: "IC-ESP32", name: "ESP32 SoC", category: "IC", currentStock: 75, safetyThreshold: 60, stockScore: 67, leadTime: "14 days", frequency: 18, status: "low" },
  { id: "IC-LM358", name: "LM358 Op-Amp", category: "IC", currentStock: 420, safetyThreshold: 200, stockScore: 22, leadTime: "6 days", frequency: 9, status: "ok" },
  { id: "REG-AMS1117", name: "AMS1117 3.3V Reg", category: "Power", currentStock: 630, safetyThreshold: 300, stockScore: 30, leadTime: "5 days", frequency: 19, status: "ok" },
  { id: "LED-RGB-0603", name: "RGB LED 0603", category: "LED", currentStock: 2100, safetyThreshold: 1000, stockScore: 18, leadTime: "3 days", frequency: 22, status: "ok" },
  { id: "CONN-USB-C", name: "USB-C Connector", category: "Connector", currentStock: 95, safetyThreshold: 100, stockScore: 74, leadTime: "12 days", frequency: 15, status: "critical" },
];

const CATEGORIES = ["All", "Passive", "IC", "Power", "LED", "Connector"];
const STATUS_FILTERS = ["All", "critical", "low", "ok"];

const STATUS_BADGE = {
  critical: { label: "CRITICAL", bg: "rgba(244,63,94,0.12)", color: "#f43f5e", border: "rgba(244,63,94,0.3)" },
  low: { label: "LOW", bg: "rgba(245,158,11,0.12)", color: "#f59e0b", border: "rgba(245,158,11,0.3)" },
  ok: { label: "OK", bg: "rgba(16,185,129,0.12)", color: "#10b981", border: "rgba(16,185,129,0.3)" },
};

const ScoreBar = ({ score }) => {
  const color = score >= 80 ? "#f43f5e" : score >= 55 ? "#f59e0b" : "#10b981";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
      <div style={{ flex: 1, height: "3px", background: "rgba(99,179,255,0.08)", borderRadius: 2, overflow: "hidden", minWidth: 60 }}>
        <div style={{ height: "100%", width: `${score}%`, background: `linear-gradient(90deg, ${color}88, ${color})`, borderRadius: 2 }} />
      </div>
      <span style={{ fontFamily: "'Syne'", fontSize: 13, fontWeight: 700, color, minWidth: 28, textAlign: "right" }}>{score}</span>
    </div>
  );
};

const COLUMNS = [
  {
    key: "id", label: "Part ID", width: 130,
    render: (v) => <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 11, color: "#00d4ff", letterSpacing: "0.06em" }}>{v}</span>,
  },
  {
    key: "name", label: "Component Name",
    render: (v) => <span style={{ fontFamily: "'Syne'", fontSize: 12, fontWeight: 600, color: "#e8f0fe" }}>{v}</span>,
  },
  {
    key: "category", label: "Category", width: 100,
    render: (v) => (
      <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 10, color: "#94a3c8", background: "rgba(99,179,255,0.06)", padding: "2px 8px", borderRadius: 4, border: "1px solid rgba(99,179,255,0.1)" }}>
        {v}
      </span>
    ),
  },
  {
    key: "currentStock", label: "Stock", align: "right", width: 90,
    render: (v, row) => (
      <span style={{ fontFamily: "'Syne'", fontSize: 14, fontWeight: 700, color: row.status === "critical" ? "#f43f5e" : row.status === "low" ? "#f59e0b" : "#10b981" }}>
        {v.toLocaleString()}
      </span>
    ),
  },
  {
    key: "safetyThreshold", label: "Threshold", align: "right", width: 100,
    render: (v) => <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 11, color: "#94a3c8" }}>{v.toLocaleString()}</span>,
  },
  {
    key: "stockScore", label: "AI Score", width: 140,
    render: (v) => <ScoreBar score={v} />,
  },
  {
    key: "leadTime", label: "Lead Time", width: 100,
    render: (v) => <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 11, color: "#94a3c8" }}>{v}</span>,
  },
  {
    key: "status", label: "Status", width: 90,
    render: (v) => {
      const s = STATUS_BADGE[v] || STATUS_BADGE.ok;
      return (
        <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 9, fontWeight: 700, letterSpacing: "0.12em", padding: "3px 8px", borderRadius: 99, background: s.bg, color: s.color, border: `1px solid ${s.border}` }}>
          {s.label}
        </span>
      );
    },
  },
];

const Inventory = () => {
  const [category, setCategory] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selected, setSelected] = useState(null);

  const filtered = MOCK_INVENTORY.filter(r =>
    (category === "All" || r.category === category) &&
    (statusFilter === "All" || r.status === statusFilter)
  );

  const criticalCount = MOCK_INVENTORY.filter(r => r.status === "critical").length;
  const lowCount = MOCK_INVENTORY.filter(r => r.status === "low").length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", animation: "fadeInUp 0.4s ease" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
            <div style={{ width: 3, height: 20, background: "linear-gradient(180deg, #6366f1, #8b5cf6)", borderRadius: 2 }} />
            <h1 style={{ fontFamily: "'Syne'", fontSize: "22px", fontWeight: 800, color: "#e8f0fe", letterSpacing: "0.04em" }}>
              Inventory
            </h1>
          </div>
          <div style={{ fontFamily: "'JetBrains Mono'", fontSize: "11px", color: "#4b5e82", letterSpacing: "0.06em" }}>
            {MOCK_INVENTORY.length} components tracked · Sorted by AI Stock Score
          </div>
        </div>
        <button style={{
          display: "flex", alignItems: "center", gap: "7px",
          padding: "10px 18px", background: "linear-gradient(135deg, rgba(0,212,255,0.1), rgba(59,130,246,0.08))",
          border: "1px solid rgba(0,212,255,0.25)", borderRadius: "8px",
          color: "#00d4ff", fontFamily: "'JetBrains Mono'", fontSize: "11px",
          fontWeight: 600, letterSpacing: "0.08em", cursor: "pointer", textTransform: "uppercase",
        }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M12 15V3m0 0L8 7m4-4l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><path d="M3 15v4a2 2 0 002 2h14a2 2 0 002-2v-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
          Export Inventory
        </button>
      </div>

      {/* Critical alert */}
      {criticalCount > 0 && (
        <AlertBanner
          type="critical"
          title={`${criticalCount} component${criticalCount > 1 ? "s" : ""} at critical stock level`}
          message="Immediate restocking required to prevent production halt."
          action="View Critical"
          onAction={() => setStatusFilter("critical")}
        />
      )}

      {/* Summary pills */}
      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
        {[
          { label: "Total", val: MOCK_INVENTORY.length, color: "#94a3c8" },
          { label: "Critical", val: criticalCount, color: "#f43f5e" },
          { label: "Low Stock", val: lowCount, color: "#f59e0b" },
          { label: "Healthy", val: MOCK_INVENTORY.length - criticalCount - lowCount, color: "#10b981" },
        ].map((s, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: "8px", padding: "8px 14px", background: "rgba(99,179,255,0.04)", border: "1px solid rgba(99,179,255,0.08)", borderRadius: 8 }}>
            <span style={{ fontFamily: "'Syne'", fontSize: 18, fontWeight: 800, color: s.color }}>{s.val}</span>
            <span style={{ fontFamily: "'JetBrains Mono'", fontSize: 10, color: "#4b5e82", textTransform: "uppercase", letterSpacing: "0.1em" }}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: "24px", alignItems: "center" }}>
        <div>
          <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 9, color: "#4b5e82", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 6 }}>Category</div>
          <div style={{ display: "flex", gap: "4px" }}>
            {CATEGORIES.map(c => (
              <button key={c} style={{
                padding: "5px 12px", borderRadius: 6, border: "1px solid",
                borderColor: category === c ? "rgba(0,212,255,0.4)" : "rgba(99,179,255,0.1)",
                background: category === c ? "rgba(0,212,255,0.08)" : "transparent",
                color: category === c ? "#00d4ff" : "#4b5e82",
                fontFamily: "'JetBrains Mono'", fontSize: 10, cursor: "pointer", letterSpacing: "0.06em",
                transition: "all 0.15s",
              }} onClick={() => setCategory(c)}>{c}</button>
            ))}
          </div>
        </div>
        <div>
          <div style={{ fontFamily: "'JetBrains Mono'", fontSize: 9, color: "#4b5e82", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 6 }}>Status</div>
          <div style={{ display: "flex", gap: "4px" }}>
            {STATUS_FILTERS.map(s => (
              <button key={s} style={{
                padding: "5px 12px", borderRadius: 6, border: "1px solid",
                borderColor: statusFilter === s ? "rgba(0,212,255,0.4)" : "rgba(99,179,255,0.1)",
                background: statusFilter === s ? "rgba(0,212,255,0.08)" : "transparent",
                color: statusFilter === s ? "#00d4ff" : "#4b5e82",
                fontFamily: "'JetBrains Mono'", fontSize: 10, cursor: "pointer",
                letterSpacing: "0.06em", textTransform: "uppercase",
                transition: "all 0.15s",
              }} onClick={() => setStatusFilter(s)}>{s}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <Table
        title="Component Inventory"
        subtitle={`Showing ${filtered.length} of ${MOCK_INVENTORY.length} components`}
        columns={COLUMNS}
        data={filtered}
        searchable
        sortable
        onRowClick={r => setSelected(r.id === selected?.id ? null : r)}
        maxHeight="480px"
      />

      {/* Detail panel when row selected */}
      {selected && (
        <div style={{
          background: "#0c1220", border: "1px solid rgba(0,212,255,0.15)",
          borderRadius: "12px", padding: "20px",
          boxShadow: "0 0 30px rgba(0,212,255,0.05)",
          animation: "fadeInUp 0.3s ease",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={{ fontFamily: "'Syne'", fontSize: 15, fontWeight: 800, color: "#e8f0fe" }}>
              {selected.name}
            </div>
            <button onClick={() => setSelected(null)} style={{ background: "transparent", border: "none", cursor: "pointer", color: "#4b5e82", fontSize: 18 }}>✕</button>
          </div>
          <StockCard
            name={selected.name}
            componentId={selected.id}
            currentStock={selected.currentStock}
            safetyThreshold={selected.safetyThreshold}
            stockScore={selected.stockScore}
            frequency={selected.frequency}
          />
        </div>
      )}
    </div>
  );
};

export default Inventory;