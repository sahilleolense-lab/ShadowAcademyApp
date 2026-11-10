import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { SPHERE_LIST } from "../../data/sphereConfig";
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
  ShoppingBag,
} from "lucide-react";

export default function Navbar() {
  const location = useLocation();
  const {
    currentUser,
    isSuperAdmin,
    dailyScoreData,
    groceryRequests,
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

  const pendingGroceryCount = (groceryRequests || []).filter((r) => r.status === "pending").length;

  return (
    <header style={styles.header}>
      <div style={styles.inner}>
        {/* Brand / Logo */}
        <Link to="/" style={styles.logoLink} onClick={() => sound.playClick()}>
          <div style={styles.logoOrb}>
            <Sparkles size={15} color="#00f0ff" />
          </div>
          <div style={styles.logoTextWrap}>
            <span style={styles.logoTitle}>SHADOW ACADEMY</span>
            <span style={styles.logoSubtitle}>LIFE OS • COGNITIVE SOVEREIGNTY</span>
          </div>
        </Link>

        {/* Horizontal Navigation: All Options Side-by-Side Horizontally */}
        <nav style={styles.navRow}>
          <Link
            to="/"
            style={{
              ...styles.navItem,
              ...(location.pathname === "/" ? styles.navItemActive : {}),
            }}
            onClick={() => sound.playClick()}
          >
            Dashboard
          </Link>

          {SPHERE_LIST.map((sphere) => {
            const isActive = location.pathname === sphere.path;
            const status = dailyScoreData.spheresStatus[sphere.id];

            return (
              <Link
                key={sphere.id}
                to={sphere.path}
                style={{
                  ...styles.sphereItem,
                  ...(isActive ? { borderColor: sphere.color, backgroundColor: "rgba(255,255,255,0.09)" } : {}),
                }}
                onClick={() => sound.playClick()}
                title={`${sphere.name} (${status?.completed || 0}/${status?.total || 0} done)`}
              >
                <span
                  style={{
                    ...styles.sphereDot,
                    backgroundColor: sphere.color,
                    boxShadow: isActive ? `0 0 8px ${sphere.color}` : "none",
                  }}
                />
                <span style={styles.sphereName}>{sphere.shortName}</span>
                {status && status.total > 0 && (
                  <span style={styles.sphereBadge}>
                    {status.completed}/{status.total}
                  </span>
                )}
              </Link>
            );
          })}

          {/* Grocery & Food Requests Hub */}
          <Link
            to="/groceries"
            style={{
              ...styles.sphereItem,
              ...(location.pathname === "/groceries"
                ? { borderColor: "#10b981", backgroundColor: "rgba(16, 185, 129, 0.15)" }
                : {}),
            }}
            onClick={() => sound.playClick()}
            title="Household Grocery & Dining Out Requests Hub"
          >
            <ShoppingBag size={12} color="#10b981" />
            <span style={styles.sphereName}>Groceries</span>
            {pendingGroceryCount > 0 && (
              <span style={styles.spherePendingBadge}>
                {pendingGroceryCount}
              </span>
            )}
          </Link>
        </nav>

        {/* Right Action HUD */}
        <div style={styles.actionRow}>
          {/* Daily Life Score Badge */}
          <Link
            to="/"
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

          {/* Voice-to-Text Button */}
          <button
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

          {/* AI Scanner Button */}
          <button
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

          {/* Audio toggle */}
          <button
            style={styles.iconButton}
            onClick={toggleSound}
            title={isMuted ? "Unmute Cosmic Audio" : "Mute Cosmic Audio"}
          >
            {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>

          {/* User Switcher Pill */}
          <button
            style={{
              ...styles.userPill,
              ...(isSuperAdmin ? styles.superAdminPill : {}),
            }}
            onClick={() => {
              sound.playClick();
              setIsUserSwitcherOpen(true);
            }}
            title="Switch User / Admin"
          >
            <span style={styles.userEmoji}>{currentUser.avatar}</span>
            <span style={styles.userPillName}>{currentUser.name}</span>
            {isSuperAdmin && (
              <span style={styles.adminMiniBadge}>
                <Crown size={10} />
              </span>
            )}
          </button>

          {/* Mobile menu toggle */}
          <button
            style={styles.mobileMenuBtn}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div style={styles.mobileDrawer}>
          <div style={styles.mobileSphereList}>
            <Link
              to="/"
              style={styles.mobileNavItem}
              onClick={() => {
                setMobileMenuOpen(false);
                sound.playClick();
              }}
            >
              Dashboard Overview
            </Link>
            {SPHERE_LIST.map((sphere) => (
              <Link
                key={sphere.id}
                to={sphere.path}
                style={styles.mobileNavItem}
                onClick={() => {
                  setMobileMenuOpen(false);
                  sound.playClick();
                }}
              >
                <span
                  style={{
                    ...styles.sphereDot,
                    backgroundColor: sphere.color,
                  }}
                />
                {sphere.name}
              </Link>
            ))}

            <Link
              to="/groceries"
              style={styles.mobileNavItem}
              onClick={() => {
                setMobileMenuOpen(false);
                sound.playClick();
              }}
            >
              <ShoppingBag size={14} color="#10b981" />
              <span>Groceries & Food Requests</span>
              {pendingGroceryCount > 0 && (
                <span style={styles.spherePendingBadge}>
                  {pendingGroceryCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

const styles = {
  header: {
    position: "sticky",
    top: 0,
    zIndex: 50,
    backgroundColor: "rgba(3, 7, 18, 0.85)",
    backdropFilter: "blur(20px)",
    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
  },
  inner: {
    maxWidth: "100%",
    margin: "0 auto",
    padding: "6px 14px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "6px",
    flexWrap: "nowrap",
  },
  logoLink: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    textDecoration: "none",
    flexShrink: 0,
  },
  logoOrb: {
    width: "28px",
    height: "28px",
    borderRadius: "8px",
    background: "linear-gradient(135deg, rgba(124, 58, 237, 0.4), rgba(0, 240, 255, 0.3))",
    border: "1px solid rgba(0, 240, 255, 0.4)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 0 10px rgba(0, 240, 255, 0.25)",
    flexShrink: 0,
  },
  logoTextWrap: {
    display: "flex",
    flexDirection: "column",
    lineHeight: 1.1,
  },
  logoTitle: {
    fontSize: "0.82rem",
    fontWeight: 800,
    letterSpacing: "0.05em",
    background: "linear-gradient(90deg, #ffffff 0%, #cbd5e1 50%, #93c5fd 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  logoSubtitle: {
    fontSize: "0.50rem",
    fontWeight: 700,
    letterSpacing: "0.04em",
    color: "#64748b",
  },
  navRow: {
    display: "flex",
    alignItems: "center",
    gap: "3px",
    flexShrink: 0,
    flexWrap: "nowrap",
    whiteSpace: "nowrap",
  },
  navItem: {
    padding: "3px 7px",
    borderRadius: "6px",
    fontSize: "0.71rem",
    fontWeight: 600,
    color: "#94a3b8",
    textDecoration: "none",
    transition: "all 0.15s ease",
    whiteSpace: "nowrap",
  },
  navItemActive: {
    color: "#ffffff",
    backgroundColor: "rgba(255, 255, 255, 0.08)",
  },
  sphereItem: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    padding: "3px 6px",
    borderRadius: "6px",
    fontSize: "0.71rem",
    fontWeight: 600,
    color: "#cbd5e1",
    textDecoration: "none",
    border: "1px solid transparent",
    transition: "all 0.15s ease",
    whiteSpace: "nowrap",
  },
  sphereDot: {
    width: "5px",
    height: "5px",
    borderRadius: "50%",
    flexShrink: 0,
  },
  sphereName: {
    fontSize: "0.71rem",
    lineHeight: 1,
  },
  sphereBadge: {
    fontSize: "0.58rem",
    color: "#94a3b8",
    background: "rgba(255, 255, 255, 0.07)",
    padding: "1px 4px",
    borderRadius: "4px",
    lineHeight: 1,
    fontWeight: 600,
  },
  spherePendingBadge: {
    fontSize: "0.58rem",
    color: "#030712",
    backgroundColor: "#00f0ff",
    padding: "1px 4px",
    borderRadius: "6px",
    lineHeight: 1,
    fontWeight: "800",
  },
  actionRow: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    flexShrink: 0,
  },
  scoreBadge: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    padding: "3px 7px",
    borderRadius: "6px",
    background: "rgba(15, 23, 42, 0.7)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    textDecoration: "none",
    color: "#f8fafc",
  },
  scoreBarTrack: {
    width: "28px",
    height: "4px",
    borderRadius: "2px",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    overflow: "hidden",
  },
  scoreBarFill: {
    height: "100%",
    borderRadius: "2px",
    background: "linear-gradient(90deg, #10b981 0%, #00f0ff 100%)",
  },
  scoreNumber: {
    fontSize: "0.72rem",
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
    padding: "3px 7px",
    borderRadius: "6px",
    background: "rgba(0, 240, 255, 0.08)",
    border: "1px solid rgba(0, 240, 255, 0.25)",
    color: "#e2e8f0",
    fontSize: "0.71rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.15s ease",
  },
  hudButtonPrimary: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    padding: "3px 8px",
    borderRadius: "6px",
    background: "linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    color: "#ffffff",
    fontSize: "0.71rem",
    fontWeight: 600,
    cursor: "pointer",
    boxShadow: "0 2px 8px rgba(124, 58, 237, 0.35)",
    transition: "all 0.15s ease",
  },
  hudButtonText: {
    fontSize: "0.71rem",
  },
  iconButton: {
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "6px",
    color: "#94a3b8",
    padding: "5px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  userPill: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    padding: "3px 8px 3px 5px",
    borderRadius: "9999px",
    background: "rgba(255, 255, 255, 0.06)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    color: "#ffffff",
    cursor: "pointer",
    fontSize: "0.74rem",
    fontWeight: 600,
  },
  superAdminPill: {
    background: "linear-gradient(135deg, rgba(14, 165, 233, 0.2), rgba(168, 85, 247, 0.2))",
    borderColor: "rgba(0, 240, 255, 0.4)",
    boxShadow: "0 0 10px rgba(0, 240, 255, 0.2)",
  },
  userEmoji: {
    fontSize: "0.95rem",
  },
  userPillName: {
    fontSize: "0.74rem",
  },
  adminMiniBadge: {
    color: "#00f0ff",
    display: "flex",
    alignItems: "center",
  },
  mobileMenuBtn: {
    display: "none",
    background: "transparent",
    border: "none",
    color: "#ffffff",
    cursor: "pointer",
    padding: "3px",
  },
  mobileDrawer: {
    padding: "14px 18px",
    borderTop: "1px solid rgba(255, 255, 255, 0.08)",
    backgroundColor: "#070b14",
  },
  mobileSphereList: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  mobileNavItem: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "7px 10px",
    borderRadius: "6px",
    fontSize: "0.85rem",
    color: "#e2e8f0",
    textDecoration: "none",
    background: "rgba(255, 255, 255, 0.04)",
  },
};
