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
    <header className="cockpit-header-wrap">
      <div className="cockpit-header-inner">
        {/* Left: Brand Identity (Matching Maison De Luxe benchmark) */}
        <Link to="/" style={styles.logoLink} onClick={() => sound.playClick()}>
          <div style={styles.logoOrb}>
            <Sparkles size={16} color="#00f0ff" />
          </div>
          <div style={styles.logoTextWrap}>
            <div style={styles.logoTitleRow}>
              <span style={styles.logoTitle}>SHADOW ACADEMY</span>
              <span style={styles.versionBadge}>LIFE OS V2</span>
            </div>
            <span className="cockpit-logo-sub" style={styles.logoSubtitle}>
              LIFE OS • COGNITIVE SOVEREIGNTY
            </span>
          </div>
        </Link>

        {/* Super Administrator / Authority Pill (Matching Benchmark Cockpit) */}
        <button
          className="cockpit-admin-card"
          onClick={() => {
            sound.playClick();
            setIsUserSwitcherOpen(true);
          }}
          title="Switch Active Profile or Sovereign View"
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

        {/* Center: Horizontal Navigation (All 9 Options Side-by-Side Without Cutoff) */}
        <nav className="cockpit-nav-row">
          {/* Dashboard */}
          <Link
            to="/"
            style={{
              ...styles.navPill,
              ...(location.pathname === "/" ? styles.navPillActiveDashboard : {}),
            }}
            onClick={() => sound.playClick()}
          >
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
                        background: `linear-gradient(135deg, ${sphere.color} 0%, rgba(15, 23, 42, 0.9) 100%)`,
                        borderColor: sphere.color,
                        color: "#ffffff",
                        boxShadow: `0 0 12px ${sphere.glowColor || "rgba(0, 240, 255, 0.4)"}`,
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
                    boxShadow: isActive ? `0 0 6px ${sphere.color}` : "none",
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
                    boxShadow: "0 0 12px rgba(16, 185, 129, 0.45)",
                  }
                : {}),
            }}
            onClick={() => sound.playClick()}
            title="Household Grocery & Dining Out Requests Hub"
          >
            <ShoppingBag
              size={12}
              color={location.pathname === "/groceries" ? "#ffffff" : "#10b981"}
            />
            <span style={styles.navPillLabel}>Groceries</span>
            {pendingGroceryCount > 0 && (
              <span style={styles.groceryCountBadge}>
                {pendingGroceryCount}
              </span>
            )}
          </Link>
        </nav>

        {/* Right: Switch Profile & HUD Utilities (Matching Switch/Logout & Theme Pills) */}
        <div style={styles.actionRow}>
          {/* Switch User Button (Matching the [Switch / Logout] wine button in snippet) */}
          <button
            style={styles.switchUserBtn}
            onClick={() => {
              sound.playClick();
              setIsUserSwitcherOpen(true);
            }}
            title="Switch User / Admin Profile"
          >
            <Crown size={11} color="#f43f5e" />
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
              <Flame size={11} color="#f59e0b" /> {currentUser.streak}d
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
            <Mic size={13} color="#00f0ff" />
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
            <ScanLine size={13} color="#ffffff" />
            <span style={styles.hudButtonText}>AI Scanner</span>
          </button>

          {/* Audio toggle */}
          <button
            style={styles.iconButton}
            onClick={toggleSound}
            title={isMuted ? "Unmute Cosmic Audio" : "Mute Cosmic Audio"}
          >
            {isMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
          </button>

          {/* Mobile menu toggle */}
          <button
            style={styles.mobileMenuBtn}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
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
    </header>
  );
}

const styles = {
  logoLink: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    textDecoration: "none",
    flexShrink: 0,
  },
  logoOrb: {
    width: "30px",
    height: "30px",
    borderRadius: "9px",
    background: "linear-gradient(135deg, #7c3aed 0%, #00f0ff 100%)",
    border: "1px solid rgba(0, 240, 255, 0.4)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 0 12px rgba(0, 240, 255, 0.25)",
    flexShrink: 0,
  },
  logoTextWrap: {
    display: "flex",
    flexDirection: "column",
    lineHeight: 1.1,
  },
  logoTitleRow: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
  },
  logoTitle: {
    fontSize: "0.82rem",
    fontWeight: 800,
    letterSpacing: "0.05em",
    color: "#ffffff",
  },
  versionBadge: {
    fontSize: "0.55rem",
    fontWeight: 700,
    letterSpacing: "0.04em",
    padding: "1px 4px",
    borderRadius: "4px",
    background: "rgba(255, 255, 255, 0.1)",
    border: "1px solid rgba(255, 255, 255, 0.15)",
    color: "#93c5fd",
  },
  logoSubtitle: {
    fontSize: "0.50rem",
    fontWeight: 600,
    letterSpacing: "0.04em",
    color: "#64748b",
  },
  adminAvatarBox: {
    width: "22px",
    height: "22px",
    borderRadius: "50%",
    background: "rgba(168, 85, 247, 0.3)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  adminAvatarEmoji: {
    fontSize: "12px",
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
    gap: "5px",
  },
  adminName: {
    fontSize: "0.72rem",
    fontWeight: 700,
    color: "#ffffff",
  },
  adminRoleTag: {
    fontSize: "0.52rem",
    fontWeight: 800,
    letterSpacing: "0.05em",
    padding: "1px 4px",
    borderRadius: "3px",
    background: "rgba(168, 85, 247, 0.35)",
    color: "#c084fc",
    border: "1px solid rgba(168, 85, 247, 0.45)",
  },
  adminScopeText: {
    fontSize: "0.50rem",
    color: "#a78bfa",
    fontWeight: 500,
  },
  navPill: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    padding: "4px 7px",
    borderRadius: "7px",
    fontSize: "0.70rem",
    fontWeight: 600,
    color: "#cbd5e1",
    textDecoration: "none",
    border: "1px solid transparent",
    transition: "all 0.15s ease",
    whiteSpace: "nowrap",
    flexShrink: 0,
    background: "transparent",
  },
  navPillActiveDashboard: {
    background: "linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)",
    borderColor: "rgba(255, 255, 255, 0.3)",
    color: "#ffffff",
    boxShadow: "0 0 12px rgba(79, 70, 229, 0.45)",
  },
  navPillDot: {
    width: "5px",
    height: "5px",
    borderRadius: "50%",
    flexShrink: 0,
  },
  navPillLabel: {
    fontSize: "0.70rem",
    lineHeight: 1,
  },
  navPillBadge: {
    fontSize: "0.56rem",
    color: "#94a3b8",
    background: "rgba(255, 255, 255, 0.08)",
    padding: "1px 3px",
    borderRadius: "3px",
    lineHeight: 1,
    fontWeight: 600,
  },
  navPillBadgeActive: {
    background: "rgba(255, 255, 255, 0.25)",
    color: "#ffffff",
  },
  groceryCountBadge: {
    fontSize: "0.56rem",
    color: "#030712",
    backgroundColor: "#00f0ff",
    padding: "1px 4px",
    borderRadius: "5px",
    lineHeight: 1,
    fontWeight: "800",
  },
  actionRow: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    flexShrink: 0,
  },
  switchUserBtn: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    padding: "4px 8px",
    borderRadius: "7px",
    background: "rgba(159, 18, 57, 0.25)",
    border: "1px solid rgba(244, 63, 94, 0.4)",
    color: "#fecdd3",
    fontSize: "0.68rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.15s ease",
    whiteSpace: "nowrap",
  },
  switchBtnText: {
    fontSize: "0.68rem",
  },
  scoreBadge: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    padding: "3px 6px",
    borderRadius: "6px",
    background: "rgba(15, 23, 42, 0.7)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    textDecoration: "none",
    color: "#f8fafc",
  },
  scoreBarTrack: {
    width: "24px",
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
    fontSize: "0.68rem",
    fontWeight: 700,
    color: "#34d399",
  },
  streakIndicator: {
    fontSize: "0.64rem",
    color: "#f59e0b",
    display: "flex",
    alignItems: "center",
    gap: "2px",
    fontWeight: 600,
  },
  hudButton: {
    display: "flex",
    alignItems: "center",
    gap: "3px",
    padding: "3px 6px",
    borderRadius: "6px",
    background: "rgba(0, 240, 255, 0.08)",
    border: "1px solid rgba(0, 240, 255, 0.25)",
    color: "#e2e8f0",
    fontSize: "0.68rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.15s ease",
  },
  hudButtonPrimary: {
    display: "flex",
    alignItems: "center",
    gap: "3px",
    padding: "3px 7px",
    borderRadius: "6px",
    background: "linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    color: "#ffffff",
    fontSize: "0.68rem",
    fontWeight: 600,
    cursor: "pointer",
    boxShadow: "0 2px 8px rgba(124, 58, 237, 0.35)",
    transition: "all 0.15s ease",
  },
  hudButtonText: {
    fontSize: "0.68rem",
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
