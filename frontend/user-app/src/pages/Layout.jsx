import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

const Layout = ({ children, activePage = "dashboard", currentPage = "Dashboard", onNavigate, onLogout }) => {
  return (
    <div style={styles.root}>
      <Navbar currentPage={currentPage} onLogout={onLogout} />
      <Sidebar activePage={activePage} onNavigate={onNavigate} />
      <main style={styles.main}>
        {/* Subtle radial gradient bg */}
        <div style={styles.bgGlow} />
        <div style={styles.content}>
          {children}
        </div>
      </main>
    </div>
  );
};

const styles = {
  root: {
    minHeight: "100vh",
    background: "#03040a",
    color: "#e8f0fe",
  },
  main: {
    marginLeft: "240px",
    marginTop: "64px",
    minHeight: "calc(100vh - 64px)",
    position: "relative",
    overflow: "hidden",
    backgroundImage:
      "linear-gradient(rgba(99,179,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(99,179,255,0.04) 1px, transparent 1px)",
    backgroundSize: "40px 40px",
  },
  bgGlow: {
    position: "fixed",
    top: "64px",
    left: "240px",
    right: 0,
    height: "50vh",
    background: "radial-gradient(ellipse at 30% 20%, rgba(0,212,255,0.03) 0%, transparent 60%), radial-gradient(ellipse at 70% 80%, rgba(99,102,241,0.03) 0%, transparent 60%)",
    pointerEvents: "none",
    zIndex: 0,
  },
  content: {
    position: "relative",
    zIndex: 1,
    padding: "28px",
    maxWidth: "1400px",
    margin: "0 auto",
  },
};

export default Layout;