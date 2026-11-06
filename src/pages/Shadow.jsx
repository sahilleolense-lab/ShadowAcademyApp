import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { sound } from "../utils/audio";
import AddQuestModal from "../components/common/AddQuestModal";
import {
  Moon,
  Shield,
  Flame,
  Sparkles,
  Plus,
  Check,
  Clock,
  Compass,
  AlertCircle,
} from "lucide-react";

export default function Shadow() {
  const { userTasks, toggleTask, currentUser, awardXp } = useApp();
  const [isAddQuestOpen, setIsAddQuestOpen] = useState(false);

  // Trigger Crucible Log form
  const [triggerEvent, setTriggerEvent] = useState("");
  const [triggerReaction, setTriggerReaction] = useState("");
  const [stoicReframe, setStoicReframe] = useState("");
  const [crucibleLogs, setCrucibleLogs] = useState([
    {
      id: 1,
      event: "Unexpected server downtime during client demo",
      reaction: "Sudden spike of panic and self-blame",
      reframe: "Obstacle is the way. Handled incident with calm transparency; client praised composure.",
      date: "2026-11-04",
    },
  ]);

  const shadowTasks = userTasks.filter((t) => t.sphereId === "shadow");
  const todayStr = new Date().toLocaleDateString("en-CA");

  const submitCrucibleLog = (e) => {
    e.preventDefault();
    if (!triggerEvent.trim() || !stoicReframe.trim()) return;

    setCrucibleLogs([
      {
        id: Date.now(),
        event: triggerEvent.trim(),
        reaction: triggerReaction.trim(),
        reframe: stoicReframe.trim(),
        date: todayStr,
      },
      ...crucibleLogs,
    ]);

    setTriggerEvent("");
    setTriggerReaction("");
    setStoicReframe("");
    sound.playLevelUp();
    awardXp(30);
  };

  return (
    <div style={styles.page}>
      {/* Banner */}
      <div style={styles.banner}>
        <div style={styles.bannerLeft}>
          <div style={styles.iconCircle}>
            <Moon size={24} color="#a855f7" />
          </div>
          <div>
            <div style={styles.titleRow}>
              <h1 style={styles.title}>Shadow Energy Hub</h1>
              <span style={styles.badge}>THIRD EYE CHAKRA (AJNA)</span>
            </div>
            <p style={styles.subtitle}>
              Subconscious transmutation, vice breaking, trigger reflection, and emotional sovereignty for {currentUser.name}
            </p>
          </div>
        </div>

        <button style={styles.addQuestBtn} onClick={() => setIsAddQuestOpen(true)}>
          <Plus size={16} />
          <span>New Shadow Quest</span>
        </button>
      </div>

      {/* Vice Breaker Tracker */}
      <div style={styles.viceGrid}>
        {[
          { name: "Zero Doomscrolling", streak: 18, color: "#a855f7" },
          { name: "Zero Emotional Outbursts", streak: 14, color: "#00f0ff" },
          { name: "No Processed Sugars", streak: 9, color: "#10b981" },
        ].map((vice, idx) => (
          <div key={idx} style={styles.viceCard}>
            <span style={styles.viceName}>{vice.name}</span>
            <div style={styles.viceStreakRow}>
              <Flame size={18} color="#f59e0b" />
              <span style={styles.viceStreak}>{vice.streak} Days Free</span>
            </div>
            <span style={styles.viceSub}>Crucible Mastery Maintained</span>
          </div>
        ))}
      </div>

      {/* Trigger Crucible Log Form */}
      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <h2 style={styles.cardTitle}>Stoic Trigger Crucible</h2>
          <span style={styles.badgePurple}>Alchemical Journal</span>
        </div>

        <form onSubmit={submitCrucibleLog} style={styles.crucibleForm}>
          <div style={styles.twoCol}>
            <div>
              <label style={styles.inputLabel}>Triggering Event / Catalyst</label>
              <input
                type="text"
                placeholder="What triggered frustration, friction, or impulse?"
                value={triggerEvent}
                onChange={(e) => setTriggerEvent(e.target.value)}
                style={styles.input}
                required
              />
            </div>
            <div>
              <label style={styles.inputLabel}>Initial Subconscious Reaction</label>
              <input
                type="text"
                placeholder="What visceral emotion or urge arose?"
                value={triggerReaction}
                onChange={(e) => setTriggerReaction(e.target.value)}
                style={styles.input}
              />
            </div>
          </div>

          <div>
            <label style={styles.inputLabel}>Transmutation & Stoic Reframe *</label>
            <textarea
              rows={2}
              placeholder="How do you reframe this friction into fuel for sovereign character?"
              value={stoicReframe}
              onChange={(e) => setStoicReframe(e.target.value)}
              style={styles.textarea}
              required
            />
          </div>

          <div style={styles.formFooter}>
            <span style={styles.xpNotice}>+30 Shadow XP awarded upon transmutation</span>
            <button type="submit" style={styles.transmuteBtn}>
              Transmute & Enshrine
            </button>
          </div>
        </form>

        {/* Existing Crucible Logs */}
        <div style={styles.logsList}>
          {crucibleLogs.map((log) => (
            <div key={log.id} style={styles.logCard}>
              <div style={styles.logHeader}>
                <span style={styles.logDate}>{log.date}</span>
                <span style={styles.logBadge}>Transmuted</span>
              </div>
              <p style={styles.logEvent}>
                <strong>Event:</strong> {log.event}
              </p>
              {log.reaction && (
                <p style={styles.logReaction}>
                  <strong>Impulse:</strong> {log.reaction}
                </p>
              )}
              <p style={styles.logReframe}>
                <strong>Sovereign Reframe:</strong> {log.reframe}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Shadow Quests */}
      <div style={{ ...styles.card, marginTop: "24px" }}>
        <div style={styles.cardHeader}>
          <h2 style={styles.cardTitle}>Shadow Work Disciplines</h2>
          <span style={styles.badgeCount}>{shadowTasks.length} Quests</span>
        </div>

        <div style={styles.taskList}>
          {shadowTasks.length === 0 ? (
            <div style={styles.emptyNotice}>No shadow quests logged today.</div>
          ) : (
            shadowTasks.map((task) => {
              const isCompleted =
                task.status === "completed" ||
                (task.completionDates && task.completionDates.includes(todayStr));

              return (
                <div
                  key={task.id}
                  style={{
                    ...styles.taskCard,
                    ...(isCompleted ? styles.taskCardCompleted : {}),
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

                  <div style={styles.taskBody}>
                    <div style={styles.metaRow}>
                      <span style={styles.durationTag}>
                        <Clock size={11} /> {task.duration || "20 min"}
                      </span>
                      <span style={styles.xpTag}>+{task.xp || 30} XP</span>
                    </div>

                    <h3
                      style={{
                        ...styles.taskTitle,
                        ...(isCompleted ? styles.taskTitleCompleted : {}),
                      }}
                      onClick={() => toggleTask(task.id)}
                    >
                      {task.title}
                    </h3>

                    {task.description && (
                      <p style={styles.taskDesc}>{task.description}</p>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <AddQuestModal
        isOpen={isAddQuestOpen}
        onClose={() => setIsAddQuestOpen(false)}
        defaultSphereId="shadow"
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
    background: "radial-gradient(circle at top right, rgba(168, 85, 247, 0.15) 0%, rgba(15, 23, 42, 0.8) 100%)",
    border: "1px solid rgba(168, 85, 247, 0.25)",
    boxShadow: "0 15px 35px -10px rgba(0, 0, 0, 0.6), 0 0 30px rgba(168, 85, 247, 0.1)",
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
    background: "rgba(168, 85, 247, 0.15)",
    border: "1px solid rgba(168, 85, 247, 0.35)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 0 20px rgba(168, 85, 247, 0.25)",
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
    background: "rgba(168, 85, 247, 0.2)",
    color: "#d8b4fe",
    border: "1px solid rgba(168, 85, 247, 0.4)",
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
    background: "linear-gradient(135deg, #a855f7 0%, #7c3aed 100%)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    color: "#ffffff",
    fontWeight: 700,
    fontSize: "0.85rem",
    cursor: "pointer",
    boxShadow: "0 4px 15px rgba(168, 85, 247, 0.35)",
  },
  viceGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
    gap: "14px",
    marginBottom: "24px",
  },
  viceCard: {
    padding: "16px",
    borderRadius: "16px",
    background: "rgba(15, 23, 42, 0.65)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
  },
  viceName: {
    display: "block",
    fontSize: "0.82rem",
    fontWeight: 600,
    color: "#f8fafc",
    marginBottom: "8px",
  },
  viceStreakRow: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    marginBottom: "4px",
  },
  viceStreak: {
    fontSize: "1.2rem",
    fontWeight: 800,
    color: "#f59e0b",
  },
  viceSub: {
    fontSize: "0.7rem",
    color: "#64748b",
  },
  card: {
    padding: "24px",
    borderRadius: "24px",
    background: "rgba(15, 23, 42, 0.65)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "18px",
    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
    paddingBottom: "14px",
  },
  cardTitle: {
    margin: 0,
    fontSize: "1.15rem",
    color: "#ffffff",
    fontWeight: 700,
  },
  badgePurple: {
    fontSize: "0.72rem",
    color: "#d8b4fe",
    background: "rgba(168, 85, 247, 0.15)",
    padding: "2px 8px",
    borderRadius: "9999px",
    fontWeight: 700,
  },
  crucibleForm: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
    marginBottom: "24px",
  },
  twoCol: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "12px",
  },
  inputLabel: {
    display: "block",
    fontSize: "0.75rem",
    color: "#cbd5e1",
    fontWeight: 600,
    marginBottom: "6px",
  },
  input: {
    width: "100%",
    background: "#090d16",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    borderRadius: "10px",
    color: "#ffffff",
    padding: "10px 14px",
    fontSize: "0.85rem",
    outline: "none",
  },
  textarea: {
    width: "100%",
    background: "#090d16",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    borderRadius: "10px",
    color: "#ffffff",
    padding: "10px 14px",
    fontSize: "0.85rem",
    outline: "none",
    resize: "vertical",
  },
  formFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  xpNotice: {
    fontSize: "0.75rem",
    color: "#a855f7",
    fontWeight: 600,
  },
  transmuteBtn: {
    padding: "10px 20px",
    borderRadius: "10px",
    background: "linear-gradient(135deg, #a855f7 0%, #7c3aed 100%)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    color: "#ffffff",
    fontWeight: 700,
    fontSize: "0.85rem",
    cursor: "pointer",
  },
  logsList: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    borderTop: "1px solid rgba(255, 255, 255, 0.06)",
    paddingTop: "16px",
  },
  logCard: {
    padding: "14px",
    borderRadius: "14px",
    background: "rgba(11, 15, 25, 0.7)",
    border: "1px solid rgba(255, 255, 255, 0.06)",
  },
  logHeader: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "0.72rem",
    marginBottom: "6px",
  },
  logDate: {
    color: "#64748b",
  },
  logBadge: {
    color: "#10b981",
    fontWeight: 700,
  },
  logEvent: {
    margin: "0 0 4px 0",
    fontSize: "0.82rem",
    color: "#cbd5e1",
  },
  logReaction: {
    margin: "0 0 4px 0",
    fontSize: "0.82rem",
    color: "#f87171",
  },
  logReframe: {
    margin: 0,
    fontSize: "0.85rem",
    color: "#d8b4fe",
    fontWeight: 500,
  },
  badgeCount: {
    fontSize: "0.75rem",
    color: "#a855f7",
    background: "rgba(168, 85, 247, 0.15)",
    padding: "2px 8px",
    borderRadius: "9999px",
    fontWeight: 700,
  },
  taskList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  emptyNotice: {
    textAlign: "center",
    padding: "30px",
    color: "#64748b",
    fontSize: "0.85rem",
  },
  taskCard: {
    display: "flex",
    alignItems: "flex-start",
    gap: "14px",
    padding: "16px",
    borderRadius: "16px",
    background: "rgba(11, 15, 25, 0.75)",
    border: "1px solid rgba(255, 255, 255, 0.07)",
    borderLeft: "4px solid #a855f7",
    transition: "all 0.2s ease",
  },
  taskCardCompleted: {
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
    backgroundColor: "#a855f7",
    borderColor: "#a855f7",
  },
  taskBody: {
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
    display: "flex",
    alignItems: "center",
    gap: "3px",
  },
  xpTag: {
    fontSize: "0.68rem",
    fontWeight: 700,
    color: "#00f0ff",
  },
  taskTitle: {
    margin: "0 0 4px 0",
    fontSize: "0.95rem",
    fontWeight: 600,
    color: "#ffffff",
    cursor: "pointer",
  },
  taskTitleCompleted: {
    textDecoration: "line-through",
    color: "#94a3b8",
  },
  taskDesc: {
    margin: 0,
    fontSize: "0.8rem",
    color: "#94a3b8",
  },
};
