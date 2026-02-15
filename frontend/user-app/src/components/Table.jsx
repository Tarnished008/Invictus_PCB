import { useState } from "react";

const Table = ({
  columns = [],
  data = [],
  title = "",
  subtitle = "",
  searchable = true,
  sortable = true,
  onRowClick,
  emptyMessage = "No data found",
  loading = false,
  maxHeight,
}) => {
  const [search, setSearch] = useState("");
  const [sortCol, setSortCol] = useState(null);
  const [sortDir, setSortDir] = useState("asc");
  const [hovered, setHovered] = useState(null);

  const handleSort = (colKey) => {
    if (!sortable) return;
    if (sortCol === colKey) {
      setSortDir(d => d === "asc" ? "desc" : "asc");
    } else {
      setSortCol(colKey);
      setSortDir("asc");
    }
  };

  let filtered = [...data];

  if (search.trim()) {
    const q = search.toLowerCase();
    filtered = filtered.filter(row =>
      Object.values(row).some(v =>
        String(v).toLowerCase().includes(q)
      )
    );
  }

  if (sortCol) {
    filtered.sort((a, b) => {
      const av = a[sortCol];
      const bv = b[sortCol];
      const cmp = typeof av === "number" ? av - bv : String(av).localeCompare(String(bv));
      return sortDir === "asc" ? cmp : -cmp;
    });
  }

  return (
    <div style={styles.wrapper}>
      {/* Header */}
      {(title || searchable) && (
        <div style={styles.header}>
          <div>
            {title && <div style={styles.title}>{title}</div>}
            {subtitle && <div style={styles.subtitle}>{subtitle}</div>}
          </div>
          {searchable && (
            <div style={styles.searchWrap}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" style={{ color: "#4b5e82", flexShrink: 0 }}>
                <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="1.5"/>
                <path d="m21 21-4.35-4.35" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              <input
                style={styles.search}
                placeholder="Search..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              {search && (
                <button style={styles.clearBtn} onClick={() => setSearch("")}>
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
                    <line x1="18" y1="6" x2="6" y2="18" stroke="#4b5e82" strokeWidth="2" strokeLinecap="round"/>
                    <line x1="6" y1="6" x2="18" y2="18" stroke="#4b5e82" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Count pill */}
      <div style={styles.countRow}>
        <span style={styles.countPill}>{filtered.length} records</span>
        {search && (
          <span style={styles.filterPill}>
            filtered from {data.length}
          </span>
        )}
      </div>

      {/* Table */}
      <div style={{ ...styles.tableWrap, maxHeight: maxHeight || undefined }}>
        <table style={styles.table}>
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  style={{
                    ...styles.th,
                    cursor: sortable && col.sortable !== false ? "pointer" : "default",
                    width: col.width,
                    textAlign: col.align || "left",
                  }}
                  onClick={() => col.sortable !== false && handleSort(col.key)}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "5px", justifyContent: col.align === "right" ? "flex-end" : "flex-start" }}>
                    {col.label}
                    {sortable && col.sortable !== false && (
                      <span style={{ color: sortCol === col.key ? "#00d4ff" : "#4b5e82", fontSize: "9px", lineHeight: 1 }}>
                        {sortCol === col.key
                          ? sortDir === "asc" ? "↑" : "↓"
                          : "⇅"}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length} style={styles.emptyCell}>
                  <div style={{ display: "flex", justifyContent: "center", gap: "8px", padding: "32px 0" }}>
                    {[0, 1, 2].map(i => (
                      <div key={i} style={{
                        width: "8px", height: "8px", borderRadius: "50%", background: "#00d4ff",
                        animation: "pulse 1.2s ease infinite",
                        animationDelay: `${i * 0.2}s`,
                        boxShadow: "0 0 6px rgba(0,212,255,0.5)",
                      }} />
                    ))}
                  </div>
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={columns.length} style={styles.emptyCell}>
                  <div style={styles.emptyState}>
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" style={{ color: "#4b5e82", margin: "0 auto 8px" }}>
                      <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="1"/>
                      <path d="m21 21-4.35-4.35" stroke="currentColor" strokeWidth="1" strokeLinecap="round"/>
                    </svg>
                    <div style={{ fontFamily: "'JetBrains Mono'", fontSize: "12px", color: "#4b5e82" }}>
                      {emptyMessage}
                    </div>
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map((row, ri) => (
                <tr
                  key={row.id ?? ri}
                  style={{
                    ...styles.tr,
                    ...(hovered === ri ? styles.trHovered : {}),
                    ...(onRowClick ? { cursor: "pointer" } : {}),
                  }}
                  onMouseEnter={() => setHovered(ri)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => onRowClick && onRowClick(row)}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      style={{
                        ...styles.td,
                        textAlign: col.align || "left",
                      }}
                    >
                      {col.render ? col.render(row[col.key], row) : (
                        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "12px", color: "#94a3c8" }}>
                          {row[col.key] ?? "—"}
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const styles = {
  wrapper: {
    background: "#0c1220",
    border: "1px solid rgba(99,179,255,0.08)",
    borderRadius: "12px",
    overflow: "hidden",
    boxShadow: "0 4px 24px rgba(0,0,0,0.5)",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "16px 20px",
    borderBottom: "1px solid rgba(99,179,255,0.07)",
    gap: "12px",
    flexWrap: "wrap",
  },
  title: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "14px",
    fontWeight: 700,
    color: "#e8f0fe",
    letterSpacing: "0.04em",
    marginBottom: "2px",
  },
  subtitle: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "10px",
    color: "#4b5e82",
    letterSpacing: "0.06em",
  },
  searchWrap: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "rgba(99,179,255,0.04)",
    border: "1px solid rgba(99,179,255,0.1)",
    borderRadius: "7px",
    padding: "7px 12px",
    minWidth: "180px",
  },
  search: {
    flex: 1,
    background: "transparent",
    border: "none",
    outline: "none",
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "12px",
    color: "#e8f0fe",
    caretColor: "#00d4ff",
  },
  clearBtn: {
    background: "transparent",
    border: "none",
    cursor: "pointer",
    padding: "0",
    display: "flex",
    alignItems: "center",
  },
  countRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "8px 20px",
    borderBottom: "1px solid rgba(99,179,255,0.05)",
  },
  countPill: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "9px",
    color: "#4b5e82",
    letterSpacing: "0.08em",
    background: "rgba(99,179,255,0.05)",
    padding: "2px 8px",
    borderRadius: "99px",
    border: "1px solid rgba(99,179,255,0.08)",
  },
  filterPill: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "9px",
    color: "#f59e0b",
    background: "rgba(245,158,11,0.08)",
    padding: "2px 8px",
    borderRadius: "99px",
    border: "1px solid rgba(245,158,11,0.2)",
    letterSpacing: "0.08em",
  },
  tableWrap: {
    overflowY: "auto",
    overflowX: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
  },
  th: {
    padding: "10px 20px",
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "9px",
    fontWeight: 600,
    color: "#4b5e82",
    letterSpacing: "0.14em",
    textTransform: "uppercase",
    borderBottom: "1px solid rgba(99,179,255,0.07)",
    background: "rgba(99,179,255,0.02)",
    whiteSpace: "nowrap",
    userSelect: "none",
  },
  tr: {
    borderBottom: "1px solid rgba(99,179,255,0.04)",
    transition: "background 0.15s",
  },
  trHovered: {
    background: "rgba(99,179,255,0.03)",
  },
  td: {
    padding: "12px 20px",
    verticalAlign: "middle",
  },
  emptyCell: {
    padding: 0,
    textAlign: "center",
    border: "none",
  },
  emptyState: {
    padding: "40px",
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
};

export default Table;