import React from "react";
import { useApp } from "../../context/AppContext";
import {
  Zap,
  CheckCircle,
  Award,
} from "lucide-react";

export default function UserPointsCard() {
  const { currentUser, todayTasks, toggleTask, toggleSubtask } = useApp();

  const userRewardPoints = currentUser?.rewardPoints || 0;

  // Find incomplete tasks for current user that can be done to earn points
  const incompleteTasks = todayTasks
    .filter((t) => t.status !== "completed")
    .slice(0, 3);

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <div style={styles.left}>
          <div style={styles.avatarOrb}>
            <span style={styles.avatarEmoji}>{currentUser.avatar}</span>
          </div>
          <div>
            <div style={styles.titleRow}>
              <h3 style={styles.title}>{currentUser.name}'s Task Points & Preferences</h3>
              <span style={styles.lvlBadge}>LVL {currentUser.level}</span>
            </div>
            <p style={styles.subtitle}>
              Complete daily quests & subtasks to earn eligible points for snacks, treats & dining out
            </p>
          </div>
        </div>

        {/* Large Points HUD */}
        <div style={styles.pointsHud}>
          <div style={styles.pointsIconWrap}>
            <Zap size={22} color="#00f0ff" />
          </div>
          <div>
            <div style={styles.pointsValue}>{userRewardPoints}</div>
            <div style={styles.pointsLabel}>Available Points</div>
          </div>
        </div>
      </div>

      {/* Tiers Explanation Bar */}
      <div style={styles.tiersBar}>
        <div style={styles.tierItem}>
          <div style={styles.tierDot} />
          <span style={styles.tierName}>Essentials:</span>
          <span style={styles.tierCost}>0 Pts (Always Free)</span>
        </div>
        <div style={styles.tierItem}>
          <div style={{ ...styles.tierDot, backgroundColor: "#10b981" }} />
          <span style={styles.tierName}>Snacks & Drinks:</span>
          <span style={styles.tierCost}>30 - 45 Pts</span>
        </div>
        <div style={styles.tierItem}>
          <div style={{ ...styles.tierDot, backgroundColor: "#f59e0b" }} />
          <span style={styles.tierName}>Takeout & Dining Out:</span>
          <span style={styles.tierCost}>50 - 80 Pts</span>
        </div>
        <div style={styles.tierItem}>
          <div style={{ ...styles.tierDot, backgroundColor: "#a855f7" }} />
          <span style={styles.tierName}>Luxury Treats:</span>
          <span style={styles.tierCost}>90+ Pts</span>
        </div>
      </div>

      {/* Earn Points Live Quest Tray */}
      {incompleteTasks.length > 0 && (
        <div style={styles.questEarnSection}>
          <div style={styles.questSectionHeader}>
            <div style={styles.questHeaderLeft}>
              <Award size={15} color="#eab308" />
              <span style={styles.questHeaderText}>
                Earn Points Instantly: Complete Today's Quests
              </span>
            </div>
            <span style={styles.questHint}>+25 pts per quest • +10 pts per subtask</span>
          </div>

          <div style={styles.questChipsGrid}>
            {incompleteTasks.map((t) => (
              <div key={t.id} style={styles.questChip}>
                <div style={styles.questChipMain}>
                  <button
                    style={styles.checkBtn}
                    onClick={() => toggleTask(t.id)}
                    title="Complete quest to earn points"
                  >
                    <CheckCircle size={16} color="#64748b" />
                  </button>
                  <div style={styles.questDetails}>
                    <span style={styles.questTitle}>{t.title}</span>
                    <span style={styles.questReward}>+{t.xp || 25} Pts</span>
                  </div>
                </div>

                {/* Subtask quick check if present */}
                {t.subtasks && t.subtasks.length > 0 && (
                  <div style={styles.subtaskRow}>
                    {t.subtasks.slice(0, 2).map((st) => (
                      <button
                        key={st.id}
                        style={{
                          ...styles.subtaskBtn,
                          ...(st.completed ? styles.subtaskBtnDone : {}),
                        }}
                        onClick={() => toggleSubtask(t.id, st.id)}
                        title="Toggle subtask (+10 pts)"
                      >
                        <span style={styles.subtaskDot}>{st.completed ? "✓" : "○"}</span>
                        <span style={styles.subtaskName}>{st.title}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  card: {
    background: "rgba(15, 23, 42, 0.75)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "20px",
    padding: "20px 24px",
    marginBottom: "24px",
    boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.5)",
    backdropFilter: "blur(12px)",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "16px",
    marginBottom: "16px",
  },
  left: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  avatarOrb: {
    width: "48px",
    height: "48px",
    borderRadius: "14px",
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.15)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarEmoji: {
    fontSize: "24px",
  },
  titleRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  title: {
    margin: 0,
    fontSize: "18px",
    fontWeight: "700",
    color: "#ffffff",
  },
  lvlBadge: {
    fontSize: "10px",
    fontWeight: "800",
    padding: "3px 8px",
    borderRadius: "12px",
    background: "rgba(0, 240, 255, 0.12)",
    border: "1px solid rgba(0, 240, 255, 0.3)",
    color: "#00f0ff",
  },
  subtitle: {
    margin: "3px 0 0 0",
    fontSize: "12px",
    color: "#94a3b8",
  },
  pointsHud: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    background: "radial-gradient(circle at top right, rgba(0, 240, 255, 0.15) 0%, rgba(3, 7, 18, 0.7) 100%)",
    border: "1px solid rgba(0, 240, 255, 0.3)",
    borderRadius: "16px",
    padding: "10px 18px",
    boxShadow: "0 0 20px rgba(0, 240, 255, 0.15)",
  },
  pointsIconWrap: {
    width: "36px",
    height: "36px",
    borderRadius: "10px",
    background: "rgba(0, 240, 255, 0.12)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  pointsValue: {
    fontSize: "24px",
    fontWeight: "800",
    color: "#00f0ff",
    lineHeight: "1",
    fontVariantNumeric: "tabular-nums",
  },
  pointsLabel: {
    fontSize: "10px",
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    color: "#94a3b8",
    marginTop: "2px",
  },
  tiersBar: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    flexWrap: "wrap",
    padding: "10px 14px",
    borderRadius: "12px",
    background: "rgba(3, 7, 18, 0.5)",
    border: "1px solid rgba(255, 255, 255, 0.05)",
    fontSize: "12px",
    marginBottom: "16px",
  },
  tierItem: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  tierDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    backgroundColor: "#94a3b8",
  },
  tierName: {
    color: "#94a3b8",
  },
  tierCost: {
    color: "#ffffff",
    fontWeight: "600",
  },
  questEarnSection: {
    background: "rgba(3, 7, 18, 0.4)",
    border: "1px solid rgba(234, 179, 8, 0.2)",
    borderRadius: "14px",
    padding: "12px 16px",
  },
  questSectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "10px",
    flexWrap: "wrap",
    gap: "8px",
  },
  questHeaderLeft: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  questHeaderText: {
    fontSize: "12px",
    fontWeight: "700",
    color: "#fef08a",
  },
  questHint: {
    fontSize: "11px",
    color: "#94a3b8",
  },
  questChipsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "10px",
  },
  questChip: {
    background: "rgba(255, 255, 255, 0.03)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "10px",
    padding: "8px 12px",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  questChipMain: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  checkBtn: {
    background: "transparent",
    border: "none",
    cursor: "pointer",
    padding: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  questDetails: {
    flex: 1,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  questTitle: {
    fontSize: "12px",
    color: "#ffffff",
    fontWeight: "500",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    maxWidth: "160px",
  },
  questReward: {
    fontSize: "11px",
    fontWeight: "700",
    color: "#eab308",
  },
  subtaskRow: {
    display: "flex",
    gap: "6px",
    flexWrap: "wrap",
    paddingLeft: "26px",
  },
  subtaskBtn: {
    background: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "6px",
    padding: "3px 8px",
    color: "#cbd5e1",
    fontSize: "10px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "4px",
    maxWidth: "140px",
  },
  subtaskBtnDone: {
    borderColor: "#10b981",
    color: "#34d399",
  },
  subtaskDot: {
    fontSize: "10px",
    fontWeight: "800",
  },
  subtaskName: {
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
};
