import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { SPHERE_LIST } from "../../data/sphereConfig";
import { sound } from "../../utils/audio";
import {
  Layers,
  Activity,
  ShoppingBag,
  Home,
  Users,
  Coins,
  BookOpen,
  Moon,
  Sparkles,
  Plus,
} from "lucide-react";

// Icon mapping for each module
const SPHERE_ICONS = {
  physical: Activity,
  environmental: Home,
  family: Users,
  finance: Coins,
  academic: BookOpen,
  shadow: Moon,
  spiritual: Sparkles,
};

export default function Sidebar() {
  const location = useLocation();
  const {
    currentUser,
    isSuperAdmin,
    canManageTasks,
    openNewTaskModal,
    dailyScoreData,
    groceryRequests,
  } = useApp();

  const pendingGroceryCount = (groceryRequests || []).filter((r) => r.status === "pending").length;

  return (
    <aside className="cockpit-sidebar" style={styles.sidebar}>
      {/* Sidebar Top Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <Layers size={15} color="#94a3b8" />
          <span style={styles.headerTitle}>SPHERE MODULES</span>
        </div>
        <span style={styles.tabsBadge}>9 MODULES</span>
      </div>

      {/* Prominent + New Task Action for Supervisors (Sahil & Gloria) */}
      {canManageTasks && (
        <button
          style={styles.newQuestSidebarBtn}
          onClick={() => openNewTaskModal("physical", "charlee")}
          title="Assign Family Quest to Charlie, Evie, or Family"
        >
          <div style={styles.newQuestIconCircle}>
            <Plus size={14} color="#030712" strokeWidth={3} />
          </div>
          <div style={styles.newQuestTextWrap}>
            <span style={styles.newQuestTitle}>+ New Task</span>
            <span style={styles.newQuestSub}>Assign Quest</span>
          </div>
        </button>
      )}

      {/* Modules List: Top to Bottom Transposed Navigation with Interactive Hover Glows */}
      <nav style={styles.navList}>
        {/* 1. Dashboard / Master Cockpit (Celestial Meridian) */}
        {(() => {
          const isActive = location.pathname === "/";
          return (
            <Link
              to="/"
              className={`cockpit-nav-item ${isActive ? "cockpit-nav-item-active" : ""}`}
              style={{
                "--nav-glow-color": "#00f0ff",
                "--nav-glow-border": "rgba(0, 240, 255, 0.4)",
                "--nav-glow-shadow": "rgba(0, 240, 255, 0.3)",
                ...(isActive ? styles.navItemActiveCockpit : {}),
              }}
              onClick={() => sound.playClick()}
              title="Master Cockpit Overview"
            >
              <div style={styles.itemLeft}>
                <Activity
                  size={15}
                  color={isActive ? "#ffffff" : "#94a3b8"}
                  style={{ flexShrink: 0 }}
                />
                <span style={styles.itemText}>1. Master Cockpit</span>
              </div>
              <span
                style={{
                  ...styles.statusBadge,
                  ...(isActive ? styles.statusBadgeActive : {}),
                }}
              >
                Overview
              </span>
            </Link>
          );
        })()}

        {/* 2 to 8. The 7 Energy Spheres */}
        {SPHERE_LIST.map((sphere, index) => {
          const isActive = location.pathname === sphere.path;
          const status = dailyScoreData.spheresStatus[sphere.id];
          const IconComp = SPHERE_ICONS[sphere.id] || Sparkles;
          const itemNumber = index + 2;

          return (
            <Link
              key={sphere.id}
              to={sphere.path}
              className={`cockpit-nav-item ${isActive ? "cockpit-nav-item-active" : ""}`}
              style={{
                "--nav-glow-color": sphere.color,
                "--nav-glow-border": sphere.color,
                "--nav-glow-shadow": sphere.glowColor || "rgba(0, 240, 255, 0.35)",
                ...(isActive
                  ? {
                      background: `linear-gradient(135deg, ${sphere.color} 0%, rgba(15, 23, 42, 0.95) 100%)`,
                      borderColor: sphere.color,
                      color: "#ffffff",
                      boxShadow: `0 4px 18px ${sphere.glowColor || "rgba(0, 240, 255, 0.35)"}`,
                    }
                  : {}),
              }}
              onClick={() => sound.playClick()}
              title={`${sphere.name} • ${sphere.chakra}`}
            >
              <div style={styles.itemLeft}>
                <span
                  className="sphere-dot-indicator"
                  style={{
                    ...styles.sphereDot,
                    backgroundColor: sphere.color,
                    boxShadow: isActive ? `0 0 10px ${sphere.color}` : "none",
                    transition: "all 0.22s ease",
                  }}
                />
                <IconComp
                  size={14}
                  color={isActive ? "#ffffff" : "#94a3b8"}
                  style={{ flexShrink: 0 }}
                />
                <span style={styles.itemText}>
                  {itemNumber}. {sphere.shortName}
                </span>
              </div>

              {status && status.total > 0 && (
                <span
                  style={{
                    ...styles.statusBadge,
                    ...(isActive ? styles.statusBadgeActive : {}),
                  }}
                >
                  {status.completed}/{status.total}
                </span>
              )}
            </Link>
          );
        })}

        {/* 9. Groceries & Pantry Module */}
        {(() => {
          const isActive = location.pathname === "/groceries";
          return (
            <Link
              to="/groceries"
              className={`cockpit-nav-item ${isActive ? "cockpit-nav-item-active" : ""}`}
              style={{
                "--nav-glow-color": "#10b981",
                "--nav-glow-border": "#10b981",
                "--nav-glow-shadow": "rgba(16, 185, 129, 0.4)",
                ...(isActive
                  ? {
                      background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
                      borderColor: "#34d399",
                      color: "#ffffff",
                      boxShadow: "0 4px 18px rgba(16, 185, 129, 0.4)",
                    }
                  : {}),
              }}
              onClick={() => sound.playClick()}
              title="Living Pantry & Household Grocery Requests"
            >
              <div style={styles.itemLeft}>
                <ShoppingBag
                  size={15}
                  color={isActive ? "#ffffff" : "#10b981"}
                  style={{ flexShrink: 0 }}
                />
                <span style={styles.itemText}>9. Groceries & Pantry</span>
              </div>

              {pendingGroceryCount > 0 ? (
                <span
                  style={{
                    ...styles.statusBadge,
                    background: "#00f0ff",
                    color: "#030712",
                    fontWeight: "800",
                    boxShadow: "0 0 10px rgba(0, 240, 255, 0.5)",
                  }}
                >
                  {pendingGroceryCount} Req
                </span>
              ) : (
                <span
                  style={{
                    ...styles.statusBadge,
                    ...(isActive ? styles.statusBadgeActive : {}),
                  }}
                >
                  Synced
                </span>
              )}
            </Link>
          );
        })()}
      </nav>

      {/* Bottom Authority Card */}
      <div style={styles.authorityCard}>
        <div style={styles.authorityTopRow}>
          <span style={styles.authorityName}>{currentUser.name}</span>
          <span style={styles.authorityPin}>
            {isSuperAdmin ? "ROOT: 7777" : "SOVEREIGN"}
          </span>
        </div>
        <p style={styles.authorityDesc}>
          Supervisor floor authority for Shadow Academy.
        </p>
      </div>
    </aside>
  );
}

const styles = {
  sidebar: {
    width: "250px",
    flexShrink: 0,
    background: "rgba(10, 14, 26, 0.92)",
    backdropFilter: "blur(24px)",
    WebkitBackdropFilter: "blur(24px)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "16px",
    padding: "16px 12px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    boxShadow: "0 10px 30px -10px rgba(0, 0, 0, 0.65)",
    position: "sticky",
    top: "76px",
    height: "fit-content",
    maxHeight: "calc(100vh - 96px)",
    overflowY: "auto",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "2px 6px 12px 6px",
    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  headerTitle: {
    fontSize: "0.74rem",
    fontWeight: 800,
    letterSpacing: "0.08em",
    color: "#94a3b8",
    textTransform: "uppercase",
  },
  tabsBadge: {
    fontSize: "0.62rem",
    fontWeight: 800,
    letterSpacing: "0.04em",
    padding: "2px 7px",
    borderRadius: "8px",
    background: "rgba(245, 158, 11, 0.15)",
    color: "#f59e0b",
    border: "1px solid rgba(245, 158, 11, 0.35)",
  },
  navList: {
    display: "flex",
    flexDirection: "column",
    gap: "5px",
  },
  navItemActiveCockpit: {
    background: "linear-gradient(135deg, rgba(0, 240, 255, 0.25) 0%, rgba(15, 23, 42, 0.95) 100%)",
    borderColor: "#00f0ff",
    color: "#ffffff",
    boxShadow: "0 4px 18px rgba(0, 240, 255, 0.35)",
  },
  newQuestSidebarBtn: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "9px 12px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, rgba(0, 240, 255, 0.18) 0%, rgba(168, 85, 247, 0.22) 100%)",
    border: "1px solid rgba(0, 240, 255, 0.4)",
    boxShadow: "0 4px 14px rgba(0, 240, 255, 0.15)",
    cursor: "pointer",
    transition: "all 0.2s ease",
    textAlign: "left",
    width: "100%",
    boxSizing: "border-box",
  },
  newQuestIconCircle: {
    width: "22px",
    height: "22px",
    borderRadius: "6px",
    backgroundColor: "#00f0ff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    boxShadow: "0 0 8px rgba(0, 240, 255, 0.5)",
  },
  newQuestTextWrap: {
    display: "flex",
    flexDirection: "column",
    gap: "1px",
    minWidth: 0,
  },
  newQuestTitle: {
    fontSize: "0.82rem",
    fontWeight: 800,
    color: "#00f0ff",
    letterSpacing: "0.02em",
  },
  newQuestSub: {
    fontSize: "0.64rem",
    color: "#cbd5e1",
  },
  itemLeft: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    minWidth: 0,
  },
  itemText: {
    fontSize: "0.78rem",
    fontWeight: 600,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  sphereDot: {
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    flexShrink: 0,
  },
  statusBadge: {
    fontSize: "0.66rem",
    fontWeight: 700,
    padding: "2px 6px",
    borderRadius: "6px",
    background: "rgba(255, 255, 255, 0.08)",
    color: "#94a3b8",
    flexShrink: 0,
  },
  statusBadgeActive: {
    background: "rgba(255, 255, 255, 0.22)",
    color: "#ffffff",
    fontWeight: 800,
  },
  authorityCard: {
    marginTop: "8px",
    padding: "10px 12px",
    borderRadius: "12px",
    background: "rgba(245, 158, 11, 0.08)",
    border: "1px solid rgba(245, 158, 11, 0.25)",
    transition: "all 0.22s ease",
  },
  authorityTopRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "4px",
  },
  authorityName: {
    fontSize: "0.76rem",
    fontWeight: 800,
    color: "#fbbf24",
  },
  authorityPin: {
    fontSize: "0.62rem",
    fontWeight: 700,
    color: "#d97706",
    background: "rgba(245, 158, 11, 0.15)",
    padding: "1px 6px",
    borderRadius: "4px",
  },
  authorityDesc: {
    margin: 0,
    fontSize: "0.64rem",
    color: "#94a3b8",
    lineHeight: 1.25,
  },
};
