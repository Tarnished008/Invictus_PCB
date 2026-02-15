import { useState, useRef } from "react";

const ALLOWED_TYPES = {
  gerber: [".gbr", ".ger", ".gtl", ".gbl", ".gts", ".gbs", ".gto", ".gbo", ".gm1", ".exc", ".drl", ".ncd"],
  bom: [".csv", ".xlsx", ".xls"],
};

const FileUpload = ({
  onFilesSelected,
  multiple = false,
  type = "bom", // "gerber" | "bom" | "any"
  label,
  sublabel,
  compact = false,
}) => {
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState([]);
  const [error, setError] = useState("");
  const inputRef = useRef();

  const allowedExt = type === "any" ? [...ALLOWED_TYPES.gerber, ...ALLOWED_TYPES.bom] : ALLOWED_TYPES[type] || [];
  const displayTypes = type === "gerber" ? "Gerber RS-274X (.gbr, .gtl, .gbl…)"
    : type === "bom" ? "BOM file (.csv, .xlsx, .xls)"
    : "Gerber or BOM file";

  const handleFiles = (incoming) => {
    setError("");
    const valid = [];
    for (const f of incoming) {
      const ext = "." + f.name.split(".").pop().toLowerCase();
      if (type !== "any" && !allowedExt.includes(ext)) {
        setError(`Invalid file type: ${f.name}. Expected ${displayTypes}`);
        continue;
      }
      valid.push(f);
    }
    if (!valid.length) return;
    const final = multiple ? [...files, ...valid] : [valid[0]];
    setFiles(final);
    onFilesSelected && onFilesSelected(final);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFiles(Array.from(e.dataTransfer.files));
  };

  const removeFile = (i) => {
    const updated = files.filter((_, idx) => idx !== i);
    setFiles(updated);
    onFilesSelected && onFilesSelected(updated);
  };

  const fmtSize = (b) => b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${(b / 1024).toFixed(0)} KB`;

  const typeIcon = type === "gerber"
    ? <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><rect x="2" y="2" width="20" height="20" rx="3" stroke="#00d4ff" strokeWidth="1.2"/><path d="M7 8h10M7 12h6M7 16h8" stroke="#00d4ff" strokeWidth="1.2" strokeLinecap="round"/><circle cx="17" cy="16" r="2" fill="rgba(0,212,255,0.3)" stroke="#00d4ff" strokeWidth="1"/></svg>
    : <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18" rx="2" stroke="#6366f1" strokeWidth="1.2"/><path d="M8 7h8M3 11h18M3 15h18M8 19h8" stroke="#6366f1" strokeWidth="1" strokeLinecap="round" opacity="0.7"/></svg>;

  return (
    <div style={styles.outer}>
      {/* Drop zone */}
      <div
        style={{
          ...styles.dropZone,
          ...(dragging ? styles.dropZoneDrag : {}),
          ...(compact ? styles.dropZoneCompact : {}),
          ...(error ? { borderColor: "rgba(244,63,94,0.4)" } : {}),
        }}
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          style={{ display: "none" }}
          multiple={multiple}
          accept={allowedExt.join(",")}
          onChange={e => handleFiles(Array.from(e.target.files))}
        />

        {/* Animated grid corners */}
        <div style={styles.corner1} />
        <div style={styles.corner2} />
        <div style={styles.corner3} />
        <div style={styles.corner4} />

        {/* Dragging overlay */}
        {dragging && (
          <div style={styles.dragOverlay}>
            <div style={styles.dragText}>DROP TO UPLOAD</div>
          </div>
        )}

        <div style={styles.content}>
          {/* Icon */}
          <div style={{ ...styles.iconWrap, ...(dragging ? styles.iconWrapDrag : {}) }}>
            {dragging ? (
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <path d="M12 4L8 8h3v8h2V8h3L12 4z" fill="#00d4ff"/>
                <path d="M5 20h14" stroke="#00d4ff" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            ) : typeIcon}
          </div>

          {/* Labels */}
          <div style={styles.labelWrap}>
            <div style={styles.label}>
              {label || `Upload ${type === "gerber" ? "Gerber File" : "BOM File"}`}
            </div>
            <div style={styles.sublabel}>
              {sublabel || `Drag & drop or click to browse · ${displayTypes}`}
            </div>
          </div>

          {/* Upload button */}
          {!compact && (
            <div style={styles.browseBtn}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                <path d="M12 15V3m0 0L8 7m4-4l4 4" stroke="#00d4ff" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M3 15v4a2 2 0 002 2h14a2 2 0 002-2v-4" stroke="#00d4ff" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              Browse Files
            </div>
          )}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div style={styles.error}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
            <circle cx="12" cy="12" r="10" stroke="#f43f5e" strokeWidth="1.5"/>
            <line x1="12" y1="8" x2="12" y2="12" stroke="#f43f5e" strokeWidth="1.5" strokeLinecap="round"/>
            <line x1="12" y1="16" x2="12.01" y2="16" stroke="#f43f5e" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          {error}
        </div>
      )}

      {/* File list */}
      {files.length > 0 && (
        <div style={styles.fileList}>
          {files.map((f, i) => {
            const ext = f.name.split(".").pop().toUpperCase();
            const isGerber = ALLOWED_TYPES.gerber.includes("." + ext.toLowerCase());
            const accentColor = isGerber ? "#00d4ff" : "#6366f1";
            return (
              <div key={i} style={styles.fileItem}>
                {/* Ext badge */}
                <div style={{
                  ...styles.extBadge,
                  color: accentColor,
                  background: `${accentColor}14`,
                  border: `1px solid ${accentColor}30`,
                }}>
                  {ext}
                </div>

                {/* Info */}
                <div style={styles.fileInfo}>
                  <div style={styles.fileName}>{f.name}</div>
                  <div style={styles.fileMeta}>{fmtSize(f.size)}</div>
                </div>

                {/* Check */}
                <div style={styles.checkWrap}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <path d="M20 6L9 17l-5-5" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>

                {/* Remove */}
                <button style={styles.removeBtn} onClick={() => removeFile(i)}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                    <line x1="18" y1="6" x2="6" y2="18" stroke="#4b5e82" strokeWidth="2" strokeLinecap="round"/>
                    <line x1="6" y1="6" x2="18" y2="18" stroke="#4b5e82" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const styles = {
  outer: { display: "flex", flexDirection: "column", gap: "8px" },
  dropZone: {
    position: "relative",
    border: "1px dashed rgba(99,179,255,0.2)",
    borderRadius: "10px",
    padding: "32px 24px",
    cursor: "pointer",
    transition: "all 0.25s",
    background: "rgba(99,179,255,0.02)",
    overflow: "hidden",
  },
  dropZoneCompact: { padding: "18px 20px" },
  dropZoneDrag: {
    border: "1px dashed rgba(0,212,255,0.6)",
    background: "rgba(0,212,255,0.04)",
    boxShadow: "inset 0 0 40px rgba(0,212,255,0.05)",
  },
  dragOverlay: {
    position: "absolute", inset: 0, display: "flex",
    alignItems: "center", justifyContent: "center",
    background: "rgba(0,212,255,0.03)", zIndex: 2,
  },
  dragText: {
    fontFamily: "'Syne', sans-serif", fontSize: "18px", fontWeight: 800,
    color: "#00d4ff", letterSpacing: "0.2em",
    textShadow: "0 0 20px rgba(0,212,255,0.6)",
  },
  /* Corner markers */
  corner1: { position: "absolute", top: 6, left: 6, width: 10, height: 10, borderTop: "1.5px solid rgba(0,212,255,0.4)", borderLeft: "1.5px solid rgba(0,212,255,0.4)" },
  corner2: { position: "absolute", top: 6, right: 6, width: 10, height: 10, borderTop: "1.5px solid rgba(0,212,255,0.4)", borderRight: "1.5px solid rgba(0,212,255,0.4)" },
  corner3: { position: "absolute", bottom: 6, left: 6, width: 10, height: 10, borderBottom: "1.5px solid rgba(0,212,255,0.4)", borderLeft: "1.5px solid rgba(0,212,255,0.4)" },
  corner4: { position: "absolute", bottom: 6, right: 6, width: 10, height: 10, borderBottom: "1.5px solid rgba(0,212,255,0.4)", borderRight: "1.5px solid rgba(0,212,255,0.4)" },
  content: {
    display: "flex", flexDirection: "column",
    alignItems: "center", gap: "12px", position: "relative", zIndex: 1,
  },
  iconWrap: {
    width: "52px", height: "52px", borderRadius: "12px",
    background: "rgba(99,179,255,0.05)",
    border: "1px solid rgba(99,179,255,0.1)",
    display: "flex", alignItems: "center", justifyContent: "center",
    transition: "all 0.25s",
  },
  iconWrapDrag: {
    background: "rgba(0,212,255,0.1)",
    border: "1px solid rgba(0,212,255,0.3)",
    boxShadow: "0 0 20px rgba(0,212,255,0.2)",
  },
  labelWrap: { textAlign: "center" },
  label: {
    fontFamily: "'Syne', sans-serif", fontSize: "14px", fontWeight: 700,
    color: "#e8f0fe", letterSpacing: "0.04em", marginBottom: "4px",
  },
  sublabel: {
    fontFamily: "'JetBrains Mono', monospace", fontSize: "11px",
    color: "#4b5e82", letterSpacing: "0.04em", lineHeight: 1.6,
  },
  browseBtn: {
    display: "flex", alignItems: "center", gap: "6px",
    fontFamily: "'JetBrains Mono', monospace", fontSize: "11px", fontWeight: 600,
    color: "#00d4ff", letterSpacing: "0.08em", textTransform: "uppercase",
    background: "rgba(0,212,255,0.07)", border: "1px solid rgba(0,212,255,0.2)",
    borderRadius: "6px", padding: "7px 14px",
  },
  error: {
    display: "flex", alignItems: "center", gap: "6px",
    fontFamily: "'JetBrains Mono', monospace", fontSize: "11px",
    color: "#f43f5e", background: "rgba(244,63,94,0.07)",
    border: "1px solid rgba(244,63,94,0.2)", borderRadius: "6px",
    padding: "8px 12px",
  },
  fileList: { display: "flex", flexDirection: "column", gap: "6px" },
  fileItem: {
    display: "flex", alignItems: "center", gap: "10px",
    background: "rgba(16,185,129,0.04)", border: "1px solid rgba(16,185,129,0.15)",
    borderRadius: "8px", padding: "10px 12px",
  },
  extBadge: {
    fontFamily: "'JetBrains Mono', monospace", fontSize: "9px", fontWeight: 700,
    letterSpacing: "0.1em", padding: "3px 7px", borderRadius: "4px", flexShrink: 0,
  },
  fileInfo: { flex: 1, minWidth: 0 },
  fileName: {
    fontFamily: "'JetBrains Mono', monospace", fontSize: "12px", color: "#e8f0fe",
    whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
  },
  fileMeta: {
    fontFamily: "'JetBrains Mono', monospace", fontSize: "10px", color: "#4b5e82",
    marginTop: "2px",
  },
  checkWrap: {
    width: "22px", height: "22px", borderRadius: "50%",
    background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.3)",
    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
  },
  removeBtn: {
    background: "transparent", border: "none", cursor: "pointer",
    padding: "4px", display: "flex", alignItems: "center", justifyContent: "center",
    borderRadius: "4px", flexShrink: 0,
    transition: "background 0.2s",
  },
};

export default FileUpload;