import { useState, useEffect, createContext, useContext } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";

import "./App.css";

// ── Pages
import Login        from "./pages/Login";
import Layout       from "./pages/Layout";
import Dashboard    from "./pages/Dashboard";
import Inventory    from "./pages/Inventory";
import UploadOrder  from "./pages/UploadOrder";
import Analytics    from "./pages/Analytics";
import Reports      from "./pages/Reports";

// ── Loader (for transitions)
import Loader from "./components/Loader";

// ─────────────────────────────────────────
// Auth Context
// ─────────────────────────────────────────
const AuthContext = createContext(null);

const useAuth = () => useContext(AuthContext);

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = sessionStorage.getItem("tarnished_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const login = (userData) => {
    const u = { ...userData, loginTime: new Date().toISOString() };
    sessionStorage.setItem("tarnished_user", JSON.stringify(u));
    setUser(u);
  };

  const logout = () => {
    sessionStorage.removeItem("tarnished_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

// ─────────────────────────────────────────
// Protected Route wrapper
// ─────────────────────────────────────────
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return children;
};

// ─────────────────────────────────────────
// Page → route label mapping (for Navbar breadcrumb)
// ─────────────────────────────────────────
const PAGE_LABELS = {
  "/":            "Dashboard",
  "/dashboard":   "Dashboard",
  "/inventory":   "Inventory",
  "/upload":      "Upload Order",
  "/analytics":   "Analytics",
  "/reports":     "Reports",
};

const SIDEBAR_IDS = {
  "/":            "dashboard",
  "/dashboard":   "dashboard",
  "/inventory":   "inventory",
  "/upload":      "upload",
  "/analytics":   "analytics",
  "/reports":     "reports",
};

// ─────────────────────────────────────────
// Animated page wrapper
// ─────────────────────────────────────────
const PageTransition = ({ children }) => {
  const location = useLocation();
  const [visible, setVisible] = useState(false);
  const [transitioning, setTransitioning] = useState(false);

  useEffect(() => {
    setTransitioning(true);
    setVisible(false);
    const t = setTimeout(() => {
      setTransitioning(false);
      setVisible(true);
    }, 120);
    return () => clearTimeout(t);
  }, [location.pathname]);

  return (
    <div style={{
      opacity: visible ? 1 : 0,
      transform: visible ? "translateY(0)" : "translateY(10px)",
      transition: "opacity 0.3s ease, transform 0.3s ease",
    }}>
      {transitioning ? null : children}
    </div>
  );
};

// ─────────────────────────────────────────
// Inner app — reads location, passes to Layout + Sidebar
// ─────────────────────────────────────────
const AppInner = () => {
  const location   = useLocation();
  const navigate   = useNavigate();
  const { logout } = useAuth();

  const activePage  = SIDEBAR_IDS[location.pathname]  ?? "dashboard";
  const currentPage = PAGE_LABELS[location.pathname] ?? "Dashboard";

  // Sidebar navigation handler
  const handleNavigate = (pageId) => {
    const routes = {
      dashboard: "/dashboard",
      inventory: "/inventory",
      upload:    "/upload",
      analytics: "/analytics",
      reports:   "/reports",
    };
    if (routes[pageId]) navigate(routes[pageId]);
  };

  return (
    <Layout
      activePage={activePage}
      currentPage={currentPage}
      onNavigate={handleNavigate}
      onLogout={logout}
    >
      <PageTransition>
        <Routes>
          {/* Default → Dashboard */}
          <Route index element={<Navigate to="/dashboard" replace />} />

          <Route path="/dashboard"  element={<Dashboard />} />
          <Route path="/inventory"  element={<Inventory />} />
          <Route path="/upload"     element={<UploadOrder />} />
          <Route path="/analytics"  element={<Analytics />} />
          <Route path="/reports"    element={<Reports />} />

          {/* 404 fallback */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </PageTransition>
    </Layout>
  );
};

// ─────────────────────────────────────────
// 404 page
// ─────────────────────────────────────────
const NotFound = () => {
  const navigate = useNavigate();
  return (
    <div style={styles.notFound}>
      <div style={styles.nfCode}>404</div>
      <div style={styles.nfTitle}>Route Not Found</div>
      <div style={styles.nfSub}>
        The path you requested doesn't exist in the system.
      </div>
      <button style={styles.nfBtn} onClick={() => navigate("/dashboard")}>
        ← Return to Dashboard
      </button>
    </div>
  );
};

// ─────────────────────────────────────────
// Login wrapper — redirects if already authed
// ─────────────────────────────────────────
const LoginRoute = () => {
  const { isAuthenticated, login } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const from      = location.state?.from?.pathname ?? "/dashboard";

  if (isAuthenticated) return <Navigate to={from} replace />;

  const handleLogin = (userData) => {
    login(userData);
    navigate(from, { replace: true });
  };

  return <Login onLogin={handleLogin} />;
};

// ─────────────────────────────────────────
// Root App
// ─────────────────────────────────────────
const App = () => {
  const [appReady, setAppReady] = useState(false);

  // Simulate brief boot sequence
  useEffect(() => {
    const t = setTimeout(() => setAppReady(true), 1200);
    return () => clearTimeout(t);
  }, []);

  if (!appReady) {
    return <Loader variant="fullscreen" progress={80} />;
  }

  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<LoginRoute />} />

          {/* Protected — all app routes */}
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <AppInner />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

// ─────────────────────────────────────────
// Styles
// ─────────────────────────────────────────
const styles = {
  notFound: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "60vh",
    gap: "16px",
    textAlign: "center",
  },
  nfCode: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "96px",
    fontWeight: 800,
    color: "rgba(99,179,255,0.1)",
    lineHeight: 1,
    letterSpacing: "0.1em",
  },
  nfTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "22px",
    fontWeight: 700,
    color: "#e8f0fe",
    letterSpacing: "0.06em",
  },
  nfSub: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "12px",
    color: "#4b5e82",
    letterSpacing: "0.04em",
    maxWidth: "360px",
    lineHeight: 1.8,
  },
  nfBtn: {
    marginTop: "8px",
    padding: "12px 28px",
    background: "linear-gradient(135deg, rgba(0,212,255,0.1), rgba(59,130,246,0.1))",
    border: "1px solid rgba(0,212,255,0.25)",
    borderRadius: "8px",
    color: "#00d4ff",
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "12px",
    fontWeight: 600,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    cursor: "pointer",
    transition: "all 0.2s",
  },
};

export default App;