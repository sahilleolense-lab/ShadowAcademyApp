import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AppProvider, useApp } from "./context/AppContext";

import Navbar from "./components/layout/Navbar";
import Sidebar from "./components/layout/Sidebar";
import CosmicBackground from "./components/layout/CosmicBackground";
import UserSwitcherModal from "./components/layout/UserSwitcherModal";
import AiScannerModal from "./components/ai/AiScannerModal";
import VoiceAssistantModal from "./components/voice/VoiceAssistantModal";
import NewTaskModal from "./components/common/NewTaskModal";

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
  const {
    isNewTaskModalOpen,
    closeNewTaskModal,
    newTaskDefaultSphere,
    newTaskDefaultAssignee,
  } = useApp();

  return (
    <div style={styles.shell}>
      <CosmicBackground />
      {/* Top Executive Header Bar (Maison De Luxe benchmark) */}
      <Navbar />

      {/* Main 2-Column Life OS Body: Transposed Left Sidebar + Main Content Workspace */}
      <div style={styles.cockpitBody}>
        {/* Left Sidebar: 8 Sphere Modules going Top to Bottom */}
        <Sidebar />

        {/* Right Workspace: Module Content */}
        <main style={styles.mainContainer}>
          <Routes>
            {/* Master Cockpit eliminated: Root redirects to 1. Physical / Health Energy */}
            <Route path="/" element={<Navigate to="/physical" replace />} />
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
      </div>

      {/* Global Modals */}
      <UserSwitcherModal />
      <AiScannerModal />
      <VoiceAssistantModal />
      <NewTaskModal
        isOpen={isNewTaskModalOpen}
        onClose={closeNewTaskModal}
        defaultSphereId={newTaskDefaultSphere}
        defaultAssignee={newTaskDefaultAssignee}
      />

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
  cockpitBody: {
    position: "relative",
    zIndex: 1,
    display: "flex",
    alignItems: "flex-start",
    gap: "20px",
    padding: "0 16px 48px 16px",
    maxWidth: "1680px",
    margin: "0 auto",
    width: "100%",
    boxSizing: "border-box",
  },
  mainContainer: {
    flex: 1,
    minWidth: 0,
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
    maxWidth: "1480px",
    margin: "0 auto",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
    fontSize: "0.78rem",
    color: "#64748b",
  },
  footerBrand: {
    fontWeight: 700,
    color: "#94a3b8",
  },
  footerLore: {
    color: "#64748b",
  },
  footerUsers: {
    color: "#38bdf8",
    fontWeight: 600,
  },
};
