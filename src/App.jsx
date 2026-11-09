import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AppProvider } from "./context/AppContext";

import Navbar from "./components/layout/Navbar";
import CosmicBackground from "./components/layout/CosmicBackground";
import UserSwitcherModal from "./components/layout/UserSwitcherModal";
import AiScannerModal from "./components/ai/AiScannerModal";
import VoiceAssistantModal from "./components/voice/VoiceAssistantModal";

import Home from "./pages/Home";
import Physical from "./pages/Physical";
import Environmental from "./pages/Environmental";
import Family from "./pages/Family";
import Finance from "./pages/Finance";
import Academic from "./pages/Academic";
import Shadow from "./pages/Shadow";
import Spiritual from "./pages/Spiritual";
import Admin from "./pages/Admin";
import Groceries from "./pages/Groceries";

function MainAppShell() {
  return (
    <div style={styles.shell}>
      <CosmicBackground />
      <Navbar />

      <main style={styles.mainContainer}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/physical" element={<Physical />} />
          <Route path="/environmental" element={<Environmental />} />
          <Route path="/family" element={<Family />} />
          <Route path="/finance" element={<Finance />} />
          <Route path="/academic" element={<Academic />} />
          <Route path="/shadow" element={<Shadow />} />
          <Route path="/spiritual" element={<Spiritual />} />
          <Route path="/groceries" element={<Groceries />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </main>

      {/* Global Modals */}
      <UserSwitcherModal />
      <AiScannerModal />
      <VoiceAssistantModal />

      {/* Footer */}
      <footer style={styles.footer}>
        <div style={styles.footerInner}>
          <span style={styles.footerBrand}>SHADOW ACADEMY LIFE OS • 2026</span>
          <span style={styles.footerLore}>
            Mastery of the 7 Cosmic Spheres • Cognitive, Biological & Financial Sovereignty
          </span>
          <span style={styles.footerUsers}>Sahil • Gloria • Evelyn • Charlee • Super Admin</span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppProvider>
        <MainAppShell />
      </AppProvider>
    </Router>
  );
}

const styles = {
  shell: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    position: "relative",
    color: "#ffffff",
    overflowX: "hidden",
  },
  mainContainer: {
    position: "relative",
    zIndex: 1,
    flex: 1,
    padding: "24px 20px 48px 20px",
  },
  footer: {
    position: "relative",
    zIndex: 1,
    borderTop: "1px solid rgba(255, 255, 255, 0.08)",
    background: "rgba(3, 7, 18, 0.8)",
    backdropFilter: "blur(12px)",
    padding: "20px",
    marginTop: "auto",
  },
  footerInner: {
    maxWidth: "1280px",
    margin: "0 auto",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "10px",
    fontSize: "0.75rem",
    color: "#64748b",
  },
  footerBrand: {
    fontWeight: 700,
    color: "#94a3b8",
    letterSpacing: "0.06em",
  },
  footerLore: {
    color: "#64748b",
  },
  footerUsers: {
    color: "#00f0ff",
    fontWeight: 600,
  },
};
