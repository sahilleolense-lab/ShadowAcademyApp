import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { sound } from "../../utils/audio";
import {
  Mic,
  ScanLine,
  Crown,
  Volume2,
  VolumeX,
  Menu,
  X,
  Flame,
  Sparkles,
  Plus,
} from "lucide-react";

export default function Navbar() {
  const {
    currentUser,
    isSuperAdmin,
    canManageTasks,
    openNewTaskModal,
    dailyScoreData,
    setIsScannerOpen,
    setIsVoiceOpen,
    setIsUserSwitcherOpen,
  } = useApp();

  const [isMuted, setIsMuted] = useState(sound.muted);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleSound = () => {
    const muted = sound.toggleMute();
    setIsMuted(muted);
  };

  return (
    <header className="cockpit-bar-1">
      {/* Left: Brand Identity (Shadow Academy Logo + Version Tag) */}
      <Link to="/physical" style={styles.logoLink} onClick={() => sound.playClick()}>
        <div style={styles.logoOrb}>
          <Sparkles size={17} color="#00f0ff" />
        </div>
        <div style={styles.logoTextWrap}>
          <div style={styles.logoTitleRow}>
            <span style={styles.logoTitle}>SHADOW ACADEMY</span>
            <span style={styles.versionBadge}>LIFE OS V2.0</span>
          </div>
          <span style={styles.logoSubtitle}>
            LIFE OS • COGNITIVE, HEALTH & FINANCIAL SOVEREIGNTY
          </span>
        </div>
      </Link>

      {/* Right: Executive Action Controls (Matching Maison De Luxe benchmark) */}
      <div style={styles.bar1Right}>
        {/* Super Administrator Authority Pill */}
        <button
          className="cockpit-admin-card"
          onClick={() => {
            sound.playClick();
            setIsUserSwitcherOpen(true);
          }}
          title="Switch User / Super Administrator Authority"
        >
          <div style={styles.adminAvatarBox}>
            <span style={styles.adminAvatarEmoji}>{currentUser.avatar || "👑"}</span>
          </div>
          <div style={styles.adminTextCol}>
            <div style={styles.adminNameRow}>
              <span style={styles.adminName}>{currentUser.name}</span>
              <span style={styles.adminRoleTag}>
                {isSuperAdmin ? "SUPER ADMINISTRATOR" : "SOVEREIGN"}
              </span>
            </div>
            <span className="cockpit-admin-scope" style={styles.adminScopeText}>
              Scope: All Spheres (Root Control)
            </span>
          </div>
        </button>

        {/* Dedicated + New Task Button for Sahil and Gloria */}
        {canManageTasks && (
          <button
            className="hud-btn-new-task"
            style={styles.navNewTaskBtn}
            onClick={() => {
              sound.playClick();
              openNewTaskModal("physical", "charlee");
            }}
            title="Assign New Task to Charlie, Evie, or Family"
          >
            <div style={styles.navNewTaskIcon}>
              <Plus size={13} color="#030712" strokeWidth={3} />
            </div>
            <span style={styles.navNewTaskBtnText}>+ New Task</span>
          </button>
        )}

        {/* Switch User / Profile Button */}
        <button
          className="switch-user-btn"
          style={styles.switchUserBtn}
          onClick={() => {
            sound.playClick();
            setIsUserSwitcherOpen(true);
          }}
          title="Switch Active Profile"
        >
          <Crown size={12} color="#f43f5e" />
          <span style={styles.switchBtnText}>Switch / Profile</span>
        </button>

        {/* Daily Life Score Badge */}
        <Link
          to="/physical"
          className="score-badge-hud"
          style={styles.scoreBadge}
          title={`Daily Score: ${dailyScoreData.score}% (${dailyScoreData.rank})`}
          onClick={() => sound.playClick()}
        >
          <div style={styles.scoreBarTrack}>
            <div
              style={{
                ...styles.scoreBarFill,
                width: `${dailyScoreData.score}%`,
              }}
            />
          </div>
          <span style={styles.scoreNumber}>{dailyScoreData.score}%</span>
          <span style={styles.streakIndicator}>
            <Flame size={12} color="#f59e0b" /> {currentUser.streak}d
          </span>
        </Link>

        {/* Voice Commander */}
        <button
          className="hud-btn-voice"
          style={styles.hudButton}
          onClick={() => {
            sound.playVoicePing();
            setIsVoiceOpen(true);
          }}
          title="Voice Commander & AI Audio Logging"
        >
          <Mic size={14} color="#00f0ff" />
          <span style={styles.hudButtonText}>Voice</span>
        </button>

        {/* AI Scanner */}
        <button
          className="hud-btn-ai-scanner"
          style={styles.hudButtonPrimary}
          onClick={() => {
            sound.playLaserScan();
            setIsScannerOpen(true);
          }}
          title="AI Scan: Bank Statements, Bills, Food & Task Proofs"
        >
          <ScanLine size={14} color="#ffffff" />
          <span style={styles.hudButtonText}>AI Scanner</span>
        </button>

        {/* Cosmic Audio Toggle */}
        <button
          style={styles.iconButton}
          onClick={toggleSound}
          title={isMuted ? "Unmute Cosmic Audio" : "Mute Cosmic Audio"}
        >
          {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
        </button>

        {/* Mobile menu toggle */}
        <button
          style={styles.mobileMenuBtn}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
    </header>
  );
}

const styles = {
  logoLink: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    textDecoration: "none",
    flexShrink: 0,
  },
  logoOrb: {
    width: "34px",
    height: "34px",
    borderRadius: "10px",
    background: "linear-gradient(135deg, #7c3aed 0%, #00f0ff 100%)",
    border: "1px solid rgba(0, 240, 255, 0.4)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 0 14px rgba(0, 240, 255, 0.3)",
    flexShrink: 0,
  },
  logoTextWrap: {
    display: "flex",
    flexDirection: "column",
    lineHeight: 1.15,
  },
  logoTitleRow: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  logoTitle: {
    fontSize: "0.88rem",
    fontWeight: 800,
    letterSpacing: "0.06em",
    color: "#ffffff",
  },
  versionBadge: {
    fontSize: "0.58rem",
    fontWeight: 800,
    letterSpacing: "0.05em",
    padding: "2px 5px",
    borderRadius: "4px",
    background: "rgba(255, 255, 255, 0.1)",
    border: "1px solid rgba(255, 255, 255, 0.18)",
    color: "#93c5fd",
  },
  logoSubtitle: {
    fontSize: "0.52rem",
    fontWeight: 600,
    letterSpacing: "0.05em",
    color: "#64748b",
  },
  bar1Right: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flexShrink: 0,
  },
  adminAvatarBox: {
    width: "24px",
    height: "24px",
    borderRadius: "50%",
    background: "rgba(168, 85, 247, 0.3)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  adminAvatarEmoji: {
    fontSize: "13px",
  },
  adminTextCol: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    lineHeight: 1.1,
  },
  adminNameRow: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  adminName: {
    fontSize: "0.75rem",
    fontWeight: 700,
    color: "#ffffff",
  },
  adminRoleTag: {
    fontSize: "0.54rem",
    fontWeight: 800,
    letterSpacing: "0.05em",
    padding: "1px 5px",
    borderRadius: "3px",
    background: "rgba(168, 85, 247, 0.35)",
    color: "#c084fc",
    border: "1px solid rgba(168, 85, 247, 0.45)",
  },
  adminScopeText: {
    fontSize: "0.52rem",
    color: "#a78bfa",
    fontWeight: 500,
  },
  navNewTaskBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "5px 12px",
    borderRadius: "8px",
    background: "linear-gradient(135deg, rgba(0, 240, 255, 0.22) 0%, rgba(168, 85, 247, 0.25) 100%)",
    border: "1px solid rgba(0, 240, 255, 0.45)",
    boxShadow: "0 0 12px rgba(0, 240, 255, 0.2)",
    color: "#ffffff",
    cursor: "pointer",
    transition: "all 0.18s ease",
    whiteSpace: "nowrap",
  },
  navNewTaskIcon: {
    width: "18px",
    height: "18px",
    borderRadius: "4px",
    backgroundColor: "#00f0ff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  navNewTaskBtnText: {
    fontSize: "0.75rem",
    fontWeight: 800,
    color: "#00f0ff",
    letterSpacing: "0.02em",
  },
  switchUserBtn: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    padding: "5px 10px",
    borderRadius: "8px",
    background: "rgba(159, 18, 57, 0.25)",
    border: "1px solid rgba(244, 63, 94, 0.45)",
    color: "#fecdd3",
    fontSize: "0.72rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.15s ease",
    whiteSpace: "nowrap",
  },
  switchBtnText: {
    fontSize: "0.72rem",
  },
  scoreBadge: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "4px 8px",
    borderRadius: "8px",
    background: "rgba(15, 23, 42, 0.7)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    textDecoration: "none",
    color: "#f8fafc",
  },
  scoreBarTrack: {
    width: "28px",
    height: "5px",
    borderRadius: "3px",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    overflow: "hidden",
  },
  scoreBarFill: {
    height: "100%",
    borderRadius: "3px",
    background: "linear-gradient(90deg, #10b981 0%, #00f0ff 100%)",
  },
  scoreNumber: {
    fontSize: "0.74rem",
    fontWeight: 700,
    color: "#34d399",
  },
  streakIndicator: {
    fontSize: "0.68rem",
    color: "#f59e0b",
    display: "flex",
    alignItems: "center",
    gap: "2px",
    fontWeight: 600,
  },
  hudButton: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    padding: "5px 9px",
    borderRadius: "8px",
    background: "rgba(0, 240, 255, 0.08)",
    border: "1px solid rgba(0, 240, 255, 0.25)",
    color: "#e2e8f0",
    fontSize: "0.72rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.15s ease",
  },
  hudButtonPrimary: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    padding: "5px 11px",
    borderRadius: "8px",
    background: "linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    color: "#ffffff",
    fontSize: "0.72rem",
    fontWeight: 600,
    cursor: "pointer",
    boxShadow: "0 2px 10px rgba(124, 58, 237, 0.35)",
    transition: "all 0.15s ease",
  },
  hudButtonText: {
    fontSize: "0.72rem",
  },
  iconButton: {
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "8px",
    color: "#94a3b8",
    padding: "6px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  mobileMenuBtn: {
    display: "none",
    background: "transparent",
    border: "none",
    color: "#ffffff",
    cursor: "pointer",
    padding: "4px",
  },
};
