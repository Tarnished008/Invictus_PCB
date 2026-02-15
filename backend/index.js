require("dotenv").config();
const app  = require("./src/app");

const PORT = parseInt(process.env.PORT || "5000");

const server = app.listen(PORT, () => {
  console.log(`\n  TARNISHED Backend running`);
  console.log(`   Port:  ${PORT}`);
  console.log(`   Mode:  ${process.env.NODE_ENV || "development"}`);
  console.log(`   DB:    ${process.env.DB_NAME}@${process.env.DB_HOST}`);
  console.log(`   Docs:  http://localhost:${PORT}/health\n`);
});

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("SIGTERM received - shutting down gracefully");
  server.close(() => {
    console.log("Server closed");
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  console.log("\nSIGINT - closing server");
  server.close(() => process.exit(0));
});

module.exports = server;