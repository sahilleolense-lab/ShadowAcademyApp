import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { sound } from "../utils/audio";
import AddQuestModal from "../components/common/AddQuestModal";
import {
  Activity,
  Droplet,
  Moon,
  Flame,
  Dumbbell,
  CheckCircle2,
  Plus,
  Camera,
  Check,
} from "lucide-react";

export default function Physical() {
  const { userTasks, toggleTask, openScannerForTask, currentUser, awardXp } = useApp();
  const [isAddQuestOpen, setIsAddQuestOpen] = useState(false);
  const [waterCups, setWaterCups] = useState(6); // 8 cups target
  const [pushupCount, setPushupCount] = useState(75);

  const physicalTasks = userTasks.filter((t) => t.sphereId === "physical");
  const todayStr = new Date().toLocaleDateString("en-CA");

  const addCup = () => {
    if (waterCups < 10) {
      setWaterCups((prev) => prev + 1);
      sound.playClick();
      awardXp(5);
    }
  };

  return (
    <div style={styles.page}>
      {/* Header Banner */}
      <div style={styles.banner}>
        <div style={styles.bannerLeft}>
          <div style={styles.iconCircle}>
            <Activity size={24} color="#ef4444" />
          </div>
          <div>
            <div style={styles.titleRow}>
              <h1 style={styles.title}>Physical Energy Hub</h1>
              <span style={styles.badge}>ROOT CHAKRA (MULADHARA)</span>
            </div>
            <p style={styles.subtitle}>
              Biological foundation, muscular discipline, hydration balance, and sleep restoration for {currentUser.name}
            </p>
          </div>
        </div>

        <button style={styles.addQuestBtn} onClick={() => setIsAddQuestOpen(true)}>
          <Plus size={16} />
          <span>New Physical Quest</span>
        </button>
      </div>

      {/* Vitality Telemetry Grid */}
      <div style={styles.metricsGrid}>
        {/* Hydration Tracker */}
        <div style={styles.metricCard}>
          <div style={styles.metricCardHeader}>
            <span style={styles.metricLabel}>Daily Hydration Matrix</span>
            <Droplet size={18} color="#00f0ff" />
          </div>
          <div style={styles.metricBigRow}>
            <span style={styles.metricBigVal}>{(waterCups * 0.4).toFixed(1)}L</span>
            <span style={styles.metricTarget}>/ 3.2L Goal</span>
          </div>
          {/* Visual Cup Bubbles */}
          <div style={styles.waterDotsRow}>
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                style={{
                  ...styles.waterDot,
                  backgroundColor: i < waterCups ? "#00f0ff" : "rgba(255,255,255,0.1)",
                  boxShadow: i < waterCups ? "0 0 8px #00f0ff" : "none",
                }}
              />
            ))}
          </div>
          <button style={styles.logWaterBtn} onClick={addCup}>
            + Drink 400ml Glass
          </button>
        </div>

        {/* Sleep & Rest */}
        <div style={styles.metricCard}>
          <div style={styles.metricCardHeader}>
            <span style={styles.metricLabel}>Sleep Architecture</span>
            <Moon size={18} color="#a855f7" />
          </div>
          <div style={styles.metricBigRow}>
            <span style={{ ...styles.metricBigVal, color: "#a855f7" }}>7h 45m</span>
            <span style={styles.metricTarget}>91% Recovery</span>
          </div>
          <p style={styles.metricDesc}>
            Deep Sleep: 2h 10m • REM: 1h 45m • Resting HR: 52 bpm
          </p>
          <div style={styles.statusPillPurple}>Optimal Nervous System Restoration</div>
        </div>

        {/* Strength Volume */}
        <div style={styles.metricCard}>
          <div style={styles.metricCardHeader}>
            <span style={styles.metricLabel}>Calisthenic Volume</span>
            <Dumbbell size={18} color="#ef4444" />
          </div>
          <div style={styles.metricBigRow}>
            <span style={{ ...styles.metricBigVal, color: "#ef4444" }}>{pushupCount}</span>
            <span style={styles.metricTarget}>/ 100 Reps</span>
          </div>
          <p style={styles.metricDesc}>
            Target: 4 sets of 25. Core activation and tendon conditioning.
          </p>
          <button
            style={styles.logRepBtn}
            onClick={() => {
              setPushupCount((prev) => Math.min(100, prev + 25));
              sound.playClick();
              awardXp(10);
            }}
          >
            + Log 25 Rep Set
          </button>
        </div>
      </div>

      {/* Quests Section */}
      <div style={styles.questsSection}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Physical Quests & Daily Disciplines</h2>
          <span style={styles.questCountPill}>{physicalTasks.length} Quests Active</span>
        </div>

        <div style={styles.questList}>
          {physicalTasks.map((task) => {
            const isCompleted =
              task.status === "completed" ||
              (task.completionDates && task.completionDates.includes(todayStr));

            return (
              <div
                key={task.id}
                style={{
                  ...styles.questCard,
                  ...(isCompleted ? styles.questCardCompleted : {}),
                }}
              >
                <button
                  style={{
                    ...styles.checkBtn,
                    ...(isCompleted ? styles.checkBtnCompleted : {}),
                  }}
                  onClick={() => toggleTask(task.id)}
                >
                  {isCompleted && <Check size={14} color="#ffffff" strokeWidth={3} />}
                </button>

                <div style={styles.questBody}>
                  <div style={styles.metaRow}>
                    <span style={styles.durationTag}>{task.duration || "30 min"}</span>
                    <span style={styles.xpTag}>+{task.xp || 25} XP</span>
                    {task.priority === "high" && (
                      <span style={styles.priorityTag}>High Intensity</span>
                    )}
                  </div>
                  <h3
                    style={{
                      ...styles.questTitle,
                      ...(isCompleted ? styles.questTitleCompleted : {}),
                    }}
                    onClick={() => toggleTask(task.id)}
                  >
                    {task.title}
                  </h3>
                  {task.description && (
                    <p style={styles.questDesc}>{task.description}</p>
                  )}
                </div>

                {task.requiresProof && !isCompleted && (
                  <button
                    style={styles.scanProofBtn}
                    onClick={() => openScannerForTask(task)}
                  >
                    <Camera size={14} />
                    <span>AI Proof</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <AddQuestModal
        isOpen={isAddQuestOpen}
        onClose={() => setIsAddQuestOpen(false)}
        defaultSphereId="physical"
      />
    </div>
  );
}

const styles = {
  page: {
    maxWidth: "1280px",
    margin: "0 auto",
  },
  banner: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "24px 28px",
    borderRadius: "24px",
    background: "radial-gradient(circle at top right, rgba(239, 68, 68, 0.15) 0%, rgba(15, 23, 42, 0.8) 100%)",
    border: "1px solid rgba(239, 68, 68, 0.25)",
    boxShadow: "0 15px 35px -10px rgba(0, 0, 0, 0.6), 0 0 30px rgba(239, 68, 68, 0.1)",
    marginBottom: "24px",
    flexWrap: "wrap",
    gap: "16px",
  },
  bannerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  iconCircle: {
    width: "52px",
    height: "52px",
    borderRadius: "16px",
    background: "rgba(239, 68, 68, 0.15)",
    border: "1px solid rgba(239, 68, 68, 0.35)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 0 20px rgba(239, 68, 68, 0.25)",
  },
  titleRow: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  title: {
    margin: 0,
    fontSize: "1.4rem",
    fontWeight: 800,
    color: "#ffffff",
  },
  badge: {
    fontSize: "0.68rem",
    fontWeight: 800,
    padding: "2px 8px",
    borderRadius: "6px",
    background: "rgba(239, 68, 68, 0.2)",
    color: "#fca5a5",
    border: "1px solid rgba(239, 68, 68, 0.4)",
  },
  subtitle: {
    margin: "4px 0 0 0",
    fontSize: "0.85rem",
    color: "#94a3b8",
  },
  addQuestBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "10px 18px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    color: "#ffffff",
    fontWeight: 700,
    fontSize: "0.85rem",
    cursor: "pointer",
    boxShadow: "0 4px 15px rgba(239, 68, 68, 0.35)",
  },
  metricsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "16px",
    marginBottom: "24px",
  },
  metricCard: {
    padding: "20px",
    borderRadius: "20px",
    background: "rgba(15, 23, 42, 0.65)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    gap: "12px",
  },
  metricCardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  metricLabel: {
    fontSize: "0.8rem",
    color: "#94a3b8",
    fontWeight: 600,
  },
  metricBigRow: {
    display: "flex",
    alignItems: "baseline",
    gap: "8px",
  },
  metricBigVal: {
    fontSize: "1.8rem",
    fontWeight: 900,
    color: "#ffffff",
    letterSpacing: "-0.03em",
  },
  metricTarget: {
    fontSize: "0.82rem",
    color: "#64748b",
  },
  metricDesc: {
    margin: 0,
    fontSize: "0.78rem",
    color: "#94a3b8",
    lineHeight: 1.4,
  },
  waterDotsRow: {
    display: "flex",
    gap: "8px",
    margin: "4px 0",
  },
  waterDot: {
    width: "14px",
    height: "14px",
    borderRadius: "50%",
    transition: "all 0.2s ease",
  },
  logWaterBtn: {
    padding: "8px",
    borderRadius: "10px",
    background: "rgba(0, 240, 255, 0.12)",
    border: "1px solid rgba(0, 240, 255, 0.3)",
    color: "#00f0ff",
    fontSize: "0.8rem",
    fontWeight: 600,
    cursor: "pointer",
  },
  statusPillPurple: {
    fontSize: "0.72rem",
    fontWeight: 600,
    color: "#d8b4fe",
    background: "rgba(168, 85, 247, 0.15)",
    padding: "6px 10px",
    borderRadius: "8px",
    textAlign: "center",
  },
  logRepBtn: {
    padding: "8px",
    borderRadius: "10px",
    background: "rgba(239, 68, 68, 0.15)",
    border: "1px solid rgba(239, 68, 68, 0.3)",
    color: "#fca5a5",
    fontSize: "0.8rem",
    fontWeight: 600,
    cursor: "pointer",
  },
  questsSection: {
    padding: "24px",
    borderRadius: "24px",
    background: "rgba(15, 23, 42, 0.65)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
  },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "18px",
    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
    paddingBottom: "14px",
  },
  sectionTitle: {
    margin: 0,
    fontSize: "1.15rem",
    color: "#ffffff",
    fontWeight: 700,
  },
  questCountPill: {
    fontSize: "0.75rem",
    color: "#ef4444",
    background: "rgba(239, 68, 68, 0.15)",
    padding: "2px 8px",
    borderRadius: "9999px",
    fontWeight: 700,
  },
  questList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  questCard: {
    display: "flex",
    alignItems: "flex-start",
    gap: "14px",
    padding: "16px",
    borderRadius: "16px",
    background: "rgba(11, 15, 25, 0.75)",
    border: "1px solid rgba(255, 255, 255, 0.07)",
    borderLeft: "4px solid #ef4444",
    transition: "all 0.2s ease",
  },
  questCardCompleted: {
    opacity: 0.6,
  },
  checkBtn: {
    width: "24px",
    height: "24px",
    borderRadius: "50%",
    border: "2px solid rgba(255, 255, 255, 0.3)",
    background: "transparent",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    flexShrink: 0,
    marginTop: "2px",
  },
  checkBtnCompleted: {
    backgroundColor: "#ef4444",
    borderColor: "#ef4444",
  },
  questBody: {
    flex: 1,
    minWidth: 0,
  },
  metaRow: {
    display: "flex",
    gap: "8px",
    marginBottom: "4px",
  },
  durationTag: {
    fontSize: "0.7rem",
    color: "#94a3b8",
  },
  xpTag: {
    fontSize: "0.68rem",
    fontWeight: 700,
    color: "#00f0ff",
  },
  priorityTag: {
    fontSize: "0.65rem",
    fontWeight: 700,
    color: "#f87171",
  },
  questTitle: {
    margin: "0 0 4px 0",
    fontSize: "0.95rem",
    fontWeight: 600,
    color: "#ffffff",
    cursor: "pointer",
  },
  questTitleCompleted: {
    textDecoration: "line-through",
    color: "#94a3b8",
  },
  questDesc: {
    margin: 0,
    fontSize: "0.8rem",
    color: "#94a3b8",
  },
  scanProofBtn: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    padding: "6px 12px",
    borderRadius: "8px",
    background: "rgba(239, 68, 68, 0.15)",
    border: "1px solid rgba(239, 68, 68, 0.35)",
    color: "#fca5a5",
    fontSize: "0.75rem",
    fontWeight: 600,
    cursor: "pointer",
  },
};
