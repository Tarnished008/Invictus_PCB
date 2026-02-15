const express = require("express");
const cors    = require("cors");
const helmet  = require("helmet");
const morgan  = require("morgan");
const path    = require("path");
require("dotenv").config();

const app = express();

app.use(helmet());
app.use(cors({
  origin:      process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
  methods:     ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
}));
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.resolve(process.env.UPLOAD_DIR || "./uploads")));

app.get("/health", (_req, res) =>
  res.json({ status: "ok", service: "tarnished-backend", ts: new Date().toISOString() })
);

// Load each route with a try/catch so ONE bad route doesn't kill the whole server
function safeRoute(routePath) {
  try {
    const mod = require(routePath);
    if (typeof mod === "function") return mod;
    console.error("BAD EXPORT from", routePath, "- got:", typeof mod);
    // return a dummy router so the server still boots
    const dummy = require("express").Router();
    dummy.all("*", (_req, res) => res.status(500).json({ error: "Route failed to load: " + routePath }));
    return dummy;
  } catch (err) {
    console.error("FAILED TO LOAD", routePath, "->", err.message);
    const dummy = require("express").Router();
    dummy.all("*", (_req, res) => res.status(500).json({ error: err.message }));
    return dummy;
  }
}

app.use("/api/auth",       safeRoute("./routes/auth.routes"));
app.use("/api/components", safeRoute("./routes/component.routes"));
app.use("/api/orders",     safeRoute("./routes/order.routes"));
app.use("/api/analytics",  safeRoute("./routes/analytics.routes"));
app.use("/api/reports",    safeRoute("./routes/report.routes"));

app.use((_req, res) =>
  res.status(404).json({ success: false, message: "Route not found" })
);

app.use((err, _req, res, _next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ success: false, message: err.message });
});

module.exports = app;