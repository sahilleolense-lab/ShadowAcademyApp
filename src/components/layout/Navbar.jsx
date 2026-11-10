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
  Activity,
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

  // Active Sphere identification for Tier 2 status chip
  const activeSphere = SPHERE_LIST.find((s) => s.path === location.pathname);
  let activeStatusText = "Active Sphere: Overview (Multi-Chakra)";
  if (activeSphere) {
    activeStatusText = `Active Sphere: ${activeSphere.name} • ${activeSphere.chakra}`;
  } else if (location.pathname === "/groceries") {
    activeStatusText = "Active Sphere: Living Pantry & Grocery Matrix";
  } else if (location.pathname === "/") {
    activeStatusText = "Active Cockpit: Quantum Command Dashboard";
  }

  return (
    <div className="cockpit-navbar-wrapper">
      {/* ======================================================== */}
      {/* TIER 1: TOP EXECUTIVE COMMAND BAR                       */}
      {/* Left: Brand Identity (Shadow Academy + Version)          */}
      {/* Right: Super Admin Pill, Switch User, Action HUD         */}
      {/* ======================================================== */}
      <header className="cockpit-bar-1">
        {/* Left: Logo & Brand */}
        <Link to="/" style={styles.logoLink} onClick={() => sound.playClick()}>
          <div style={styles.logoOrb}>
            <Sparkles size={17} color="#00f0ff" />
          </div>
          <div style={styles.logoTextWrap}>
            <div style={styles.logoTitleRow}>
              <span style={styles.logoTitle}>SHADOW ACADEMY</span>
              <span style={styles.versionBadge}>LIFE OS V2.0</span>
            </div>
            <span style={styles.logoSubtitle}>
              LIFE OS • COGNITIVE SOVEREIGNTY & QUANTUM COCKPIT
            </span>
          </div>
        </Link>

        {/* Right Action HUD & Admin Controls */}
        <div style={styles.bar1Right}>
          {/* Super Administrator Authority Pill (Matching Maison De Luxe benchmark) */}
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

          {/* Switch User / Profile Button (Matching [Switch / Logout] in snippet) */}
          <button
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

          {/* Voice Button */}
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

          {/* Mobile menu toggle */}
          <button
            style={styles.mobileMenuBtn}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {/* ======================================================== */}
      {/* TIER 2: DEDICATED HORIZONTAL SPHERES RIBBON              */}
      {/* Positioned directly BELOW Tier 1 (As per Maison De Luxe) */}
      {/* Dashboard, Physical, Environmental, Family, Financial,  */}
      {/* Academic, Shadow, Spiritual, Groceries                   */}
      {/* ======================================================== */}
      <nav className="cockpit-bar-2">
        <div style={styles.bar2Inner}>
          <div className="cockpit-pills-row">
            {/* Dashboard Pill */}
            <Link
              to="/"
              style={{
                ...styles.navPill,
                ...(location.pathname === "/" ? styles.navPillActiveDashboard : {}),
              }}
              onClick={() => sound.playClick()}
            >
              <Activity size={13} color={location.pathname === "/" ? "#ffffff" : "#94a3b8"} />
              <span style={styles.navPillLabel}>Dashboard</span>
            </Link>

            {/* 7 Energy Spheres */}
            {SPHERE_LIST.map((sphere) => {
              const isActive = location.pathname === sphere.path;
              const status = dailyScoreData.spheresStatus[sphere.id];

              return (
                <Link
                  key={sphere.id}
                  to={sphere.path}
                  style={{
                    ...styles.navPill,
                    ...(isActive
                      ? {
                          background: `linear-gradient(135deg, ${sphere.color} 0%, rgba(15, 23, 42, 0.95) 100%)`,
                          borderColor: sphere.color,
                          color: "#ffffff",
                          boxShadow: `0 0 14px ${sphere.glowColor || "rgba(0, 240, 255, 0.45)"}`,
                        }
                      : {}),
                  }}
                  onClick={() => sound.playClick()}
                  title={`${sphere.name} (${status?.completed || 0}/${status?.total || 0} done)`}
                >
                  <span
                    style={{
                      ...styles.navPillDot,
                      backgroundColor: sphere.color,
                      boxShadow: isActive ? `0 0 8px ${sphere.color}` : "none",
                    }}
                  />
                  <span style={styles.navPillLabel}>{sphere.shortName}</span>
                  {status && status.total > 0 && (
                    <span
                      style={{
                        ...styles.navPillBadge,
                        ...(isActive ? styles.navPillBadgeActive : {}),
                      }}
                    >
                      {status.completed}/{status.total}
                    </span>
                  )}
                </Link>
              );
            })}

            {/* Groceries & Food Requests */}
            <Link
              to="/groceries"
              style={{
                ...styles.navPill,
                ...(location.pathname === "/groceries"
                  ? {
                      background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
                      borderColor: "#34d399",
                      color: "#ffffff",
                      boxShadow: "0 0 14px rgba(16, 185, 129, 0.5)",
                    }
                  : {}),
              }}
              onClick={() => sound.playClick()}
              title="Household Grocery & Dining Out Requests Hub"
            >
              <ShoppingBag
                size={13}
                color={location.pathname === "/groceries" ? "#ffffff" : "#10b981"}
              />
              <span style={styles.navPillLabel}>Groceries</span>
              {pendingGroceryCount > 0 && (
                <span style={styles.groceryCountBadge}>
                  {pendingGroceryCount}
                </span>
              )}
            </Link>
          </div>

          {/* Right Status Pill (Matching `Active Branch: Mayfair Flagship` in snippet) */}
          <div className="cockpit-status-pill" style={styles.bar2StatusPill}>
            <span style={styles.statusDotLive} />
            <span style={styles.statusPillText}>{activeStatusText}</span>
          </div>
        </div>
      </nav>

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
                    ...styles.navPillDot,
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
                <span style={styles.groceryCountBadge}>
                  {pendingGroceryCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      )}
    </div>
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
  bar2Inner: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    gap: "12px",
  },
  navPill: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "6px 12px",
    borderRadius: "8px",
    fontSize: "0.76rem",
    fontWeight: 600,
    color: "#cbd5e1",
    textDecoration: "none",
    border: "1px solid rgba(255, 255, 255, 0.06)",
    background: "rgba(255, 255, 255, 0.03)",
    transition: "all 0.15s ease",
    whiteSpace: "nowrap",
    flexShrink: 0,
  },
  navPillActiveDashboard: {
    background: "linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)",
    borderColor: "rgba(255, 255, 255, 0.3)",
    color: "#ffffff",
    boxShadow: "0 0 14px rgba(79, 70, 229, 0.45)",
  },
  navPillDot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    flexShrink: 0,
  },
  navPillLabel: {
    fontSize: "0.76rem",
    lineHeight: 1,
  },
  navPillBadge: {
    fontSize: "0.62rem",
    color: "#94a3b8",
    background: "rgba(255, 255, 255, 0.1)",
    padding: "1px 5px",
    borderRadius: "4px",
    lineHeight: 1,
    fontWeight: 700,
  },
  navPillBadgeActive: {
    background: "rgba(255, 255, 255, 0.25)",
    color: "#ffffff",
  },
  groceryCountBadge: {
    fontSize: "0.60rem",
    color: "#030712",
    backgroundColor: "#00f0ff",
    padding: "2px 5px",
    borderRadius: "6px",
    lineHeight: 1,
    fontWeight: "800",
  },
  bar2StatusPill: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    background: "rgba(16, 185, 129, 0.12)",
    border: "1px solid rgba(16, 185, 129, 0.3)",
    borderRadius: "20px",
    padding: "4px 12px",
    flexShrink: 0,
  },
  statusDotLive: {
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    backgroundColor: "#10b981",
    boxShadow: "0 0 8px #10b981",
  },
  statusPillText: {
    fontSize: "0.72rem",
    fontWeight: 600,
    color: "#34d399",
    whiteSpace: "nowrap",
  },
  mobileDrawer: {
    padding: "14px 18px",
    borderTop: "1px solid rgba(255, 255, 255, 0.08)",
    backgroundColor: "#070b14",
    marginTop: "8px",
    borderRadius: "10px",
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
