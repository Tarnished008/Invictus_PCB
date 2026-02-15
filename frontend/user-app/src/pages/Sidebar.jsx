import { Link, useLocation } from "react-router-dom";

function Sidebar() {
  const location = useLocation();

  const linkStyle = (path) => ({
    display: "block",
    padding: "10px",
    margin: "5px 0",
    color: "white",
    textDecoration: "none",
    backgroundColor: location.pathname === path ? "#334155" : "transparent",
    borderRadius: "5px"
  });

  return (
    <div style={{
      width: "220px",
      background: "#1e293b",
      color: "white",
      padding: "20px",
      height: "100vh"
    }}>
      <h2>PCB Inventory</h2>

      <Link to="/dashboard" style={linkStyle("/dashboard")}>Dashboard</Link>
      <Link to="/upload" style={linkStyle("/upload")}>Upload Order</Link>
      <Link to="/inventory" style={linkStyle("/inventory")}>Inventory</Link>
      <Link to="/analytics" style={linkStyle("/analytics")}>Analytics</Link>
      <Link to="/reports" style={linkStyle("/reports")}>Reports</Link>
    </div>
  );
}

export default Sidebar;
