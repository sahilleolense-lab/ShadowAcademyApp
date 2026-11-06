import React from "react";
import { useApp } from "../../context/AppContext";
import { ShieldCheck, UserCheck, Sparkles, X, Crown, ArrowRight } from "lucide-react";

export default function UserSwitcherModal() {
  const {
    users,
    activeUserId,
    switchUser,
    isUserSwitcherOpen,
    setIsUserSwitcherOpen,
  } = useApp();

  if (!isUserSwitcherOpen) return null;

  return (
    <div style={styles.backdrop} onClick={() => setIsUserSwitcherOpen(false)}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div style={styles.header}>
          <div style={styles.headerTitleWrap}>
            <div style={styles.iconBadge}>
              <UserCheck size={20} color="#a855f7" />
            </div>
            <div>
              <h2 style={styles.title}>Cosmic Identity Matrix</h2>
              <p style={styles.subtitle}>Select active soul vessel or enter Super Admin command mode</p>
            </div>
          </div>
          <button style={styles.closeBtn} onClick={() => setIsUserSwitcherOpen(false)}>
            <X size={18} />
          </button>
        </div>

        <div style={styles.userList}>
          {users.map((user) => {
            const isActive = user.id === activeUserId;
            const isSuper = user.role === "superadmin";

            return (
              <div
                key={user.id}
                style={{
                  ...styles.userCard,
                  ...(isActive ? styles.userCardActive : {}),
                  ...(isSuper ? styles.superAdminCard : {}),
                }}
                onClick={() => {
                  switchUser(user.id);
                  setIsUserSwitcherOpen(false);
                }}
              >
                <div style={styles.avatarWrap}>
                  <span style={styles.avatarEmoji}>{user.avatar}</span>
                  {isActive && <div style={styles.activeDot} />}
                </div>

                <div style={styles.userInfo}>
                  <div style={styles.userNameRow}>
                    <span style={styles.userName}>{user.name}</span>
                    {isSuper ? (
                      <span style={styles.superBadge}>
                        <Crown size={12} /> SUPER ADMIN
                      </span>
                    ) : (
                      <span style={styles.levelBadge}>LVL {user.level}</span>
                    )}
                  </div>
                  <div style={styles.userTitle}>{user.title}</div>
                  <div style={styles.userBio}>{user.bio}</div>
                  <div style={styles.statsRow}>
                    <span style={styles.statPill}>🔥 {user.streak}d streak</span>
                    <span style={styles.statPill}>⚡ {user.totalXp} XP</span>
                  </div>
                </div>

                <div style={styles.actionWrap}>
                  {isActive ? (
                    <span style={styles.activeText}>ACTIVE</span>
                  ) : (
                    <button style={styles.switchBtn}>
                      Switch <ArrowRight size={14} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div style={styles.footer}>
          <p style={styles.footerNote}>
            All 4 family profiles and the Super Admin account share seamless synchronization with isolated quests, finances, and scoring.
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  backdrop: {
    position: "fixed",
    inset: 0,
    backgroundColor: "rgba(0, 0, 0, 0.78)",
    backdropFilter: "blur(8px)",
    zIndex: 100,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
  },
  modal: {
    backgroundColor: "#0b0f19",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    borderRadius: "24px",
    width: "100%",
    maxWidth: "600px",
    maxHeight: "90vh",
    overflowY: "auto",
    padding: "24px",
    boxShadow: "0 25px 60px -15px rgba(0, 0, 0, 0.8), 0 0 40px rgba(124, 58, 237, 0.2)",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
    paddingBottom: "16px",
    marginBottom: "20px",
  },
  headerTitleWrap: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  iconBadge: {
    width: "40px",
    height: "40px",
    borderRadius: "12px",
    background: "rgba(168, 85, 247, 0.15)",
    border: "1px solid rgba(168, 85, 247, 0.3)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    margin: 0,
    fontSize: "1.25rem",
    fontWeight: 700,
    color: "#ffffff",
  },
  subtitle: {
    margin: 0,
    fontSize: "0.82rem",
    color: "#94a3b8",
  },
  closeBtn: {
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "10px",
    color: "#94a3b8",
    padding: "8px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  userList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  userCard: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    padding: "16px",
    borderRadius: "16px",
    background: "rgba(15, 23, 42, 0.6)",
    border: "1px solid rgba(255, 255, 255, 0.06)",
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  userCardActive: {
    background: "rgba(124, 58, 237, 0.15)",
    borderColor: "rgba(168, 85, 247, 0.5)",
    boxShadow: "0 0 20px rgba(124, 58, 237, 0.25)",
  },
  superAdminCard: {
    background: "linear-gradient(135deg, rgba(14, 165, 233, 0.12), rgba(168, 85, 247, 0.12))",
    borderColor: "rgba(0, 240, 255, 0.35)",
  },
  avatarWrap: {
    position: "relative",
    width: "48px",
    height: "48px",
    borderRadius: "14px",
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  avatarEmoji: {
    fontSize: "1.6rem",
  },
  activeDot: {
    position: "absolute",
    bottom: "-2px",
    right: "-2px",
    width: "12px",
    height: "12px",
    borderRadius: "50%",
    backgroundColor: "#10b981",
    border: "2px solid #0b0f19",
  },
  userInfo: {
    flex: 1,
    minWidth: 0,
  },
  userNameRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "2px",
  },
  userName: {
    fontWeight: 700,
    fontSize: "1rem",
    color: "#f8fafc",
  },
  superBadge: {
    fontSize: "0.68rem",
    fontWeight: 800,
    padding: "2px 8px",
    borderRadius: "6px",
    background: "rgba(0, 240, 255, 0.2)",
    color: "#00f0ff",
    border: "1px solid rgba(0, 240, 255, 0.4)",
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
  },
  levelBadge: {
    fontSize: "0.7rem",
    fontWeight: 700,
    padding: "2px 6px",
    borderRadius: "6px",
    background: "rgba(255, 255, 255, 0.08)",
    color: "#cbd5e1",
  },
  userTitle: {
    fontSize: "0.8rem",
    color: "#a855f7",
    fontWeight: 500,
    marginBottom: "4px",
  },
  userBio: {
    fontSize: "0.75rem",
    color: "#94a3b8",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    marginBottom: "6px",
  },
  statsRow: {
    display: "flex",
    gap: "8px",
  },
  statPill: {
    fontSize: "0.7rem",
    color: "#cbd5e1",
    background: "rgba(255, 255, 255, 0.05)",
    padding: "2px 6px",
    borderRadius: "4px",
  },
  actionWrap: {
    flexShrink: 0,
  },
  activeText: {
    fontSize: "0.75rem",
    fontWeight: 700,
    color: "#10b981",
    letterSpacing: "0.05em",
  },
  switchBtn: {
    background: "rgba(255, 255, 255, 0.08)",
    border: "1px solid rgba(255, 255, 255, 0.15)",
    color: "#e2e8f0",
    padding: "6px 12px",
    borderRadius: "8px",
    fontSize: "0.8rem",
    fontWeight: 600,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "4px",
  },
  footer: {
    marginTop: "20px",
    paddingTop: "14px",
    borderTop: "1px solid rgba(255, 255, 255, 0.06)",
    textAlign: "center",
  },
  footerNote: {
    margin: 0,
    fontSize: "0.75rem",
    color: "#64748b",
  },
};
