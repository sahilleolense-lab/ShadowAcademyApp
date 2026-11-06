import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { sound } from "../utils/audio";
import AddQuestModal from "../components/common/AddQuestModal";
import {
  BookOpen,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Plus,
  Check,
  Clock,
  Bookmark,
} from "lucide-react";

export default function Academic() {
  const { userTasks, toggleTask, currentUser, awardXp } = useApp();
  const [isAddQuestOpen, setIsAddQuestOpen] = useState(false);

  // Deep work focus timer state
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [selectedDuration, setSelectedDuration] = useState(25);

  const academicTasks = userTasks.filter((t) => t.sphereId === "academic");
  const todayStr = new Date().toLocaleDateString("en-CA");

  useEffect(() => {
    let interval = null;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            setIsTimerRunning(false);
            sound.playLevelUp();
            awardXp(35);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, awardXp]);

  const setTimerMinutes = (mins) => {
    setSelectedDuration(mins);
    setIsTimerRunning(false);
    setTimerSeconds(mins * 60);
    sound.playClick();
  };

  const toggleTimer = () => {
    setIsTimerRunning(!isTimerRunning);
    sound.playClick();
  };

  const resetTimer = () => {
    setIsTimerRunning(false);
    setTimerSeconds(selectedDuration * 60);
    sound.playClick();
  };

  const formatTime = (totalSecs) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div style={styles.page}>
      {/* Banner */}
      <div style={styles.banner}>
        <div style={styles.bannerLeft}>
          <div style={styles.iconCircle}>
            <BookOpen size={24} color="#3b82f6" />
          </div>
          <div>
            <div style={styles.titleRow}>
              <h1 style={styles.title}>Academic Energy Hub</h1>
              <span style={styles.badge}>THROAT CHAKRA (VISHUDDHA)</span>
            </div>
            <p style={styles.subtitle}>
              Deep work architecture, cognitive endurance, book comprehension, and systems research for {currentUser.name}
            </p>
          </div>
        </div>

        <button style={styles.addQuestBtn} onClick={() => setIsAddQuestOpen(true)}>
          <Plus size={16} />
          <span>New Academic Quest</span>
        </button>
      </div>

      {/* Deep Work Focus Terminal */}
      <div style={styles.terminalGrid}>
        <div style={styles.timerCard}>
          <div style={styles.timerHeader}>
            <span style={styles.timerLabel}>Deep Work Focus Terminal</span>
            <div style={styles.timerPresets}>
              {[25, 50, 90].map((m) => (
                <button
                  key={m}
                  style={{
                    ...styles.presetBtn,
                    ...(selectedDuration === m ? styles.presetBtnActive : {}),
                  }}
                  onClick={() => setTimerMinutes(m)}
                >
                  {m}m Sprint
                </button>
              ))}
            </div>
          </div>

          <div style={styles.clockDisplay}>
            <span style={styles.digits}>{formatTime(timerSeconds)}</span>
            <span style={styles.flowStateText}>
              {isTimerRunning ? "⚡ HIGH-COGNITION FLOW STATE ENGAGED" : "Focus timer ready to engage"}
            </span>
          </div>

          <div style={styles.timerControls}>
            <button
              style={{
                ...styles.playBtn,
                ...(isTimerRunning ? styles.pauseBtn : {}),
              }}
              onClick={toggleTimer}
            >
              {isTimerRunning ? <Pause size={18} /> : <Play size={18} />}
              <span>{isTimerRunning ? "Pause Session" : "Initiate Focus Sprint"}</span>
            </button>
            <button style={styles.resetBtn} onClick={resetTimer}>
              <RotateCcw size={16} />
            </button>
          </div>
        </div>

        {/* Reading List & Scholastic Vault */}
        <div style={styles.vaultCard}>
          <div style={styles.vaultHeader}>
            <span style={styles.vaultTitle}>Knowledge Codex & Active Papers</span>
            <Bookmark size={16} color="#3b82f6" />
          </div>

          <div style={styles.bookList}>
            {[
              { title: "Designing Data-Intensive Applications", author: "Martin Kleppmann", progress: 78 },
              { title: "Deep Work: Rules for Focused Success", author: "Cal Newport", progress: 100 },
              { title: "Thinking in Systems: A Primer", author: "Donella Meadows", progress: 45 },
            ].map((book, idx) => (
              <div key={idx} style={styles.bookItem}>
                <div style={styles.bookInfo}>
                  <h4 style={styles.bookName}>{book.title}</h4>
                  <span style={styles.bookAuthor}>{book.author}</span>
                </div>
                <div style={styles.progressCol}>
                  <span style={styles.bookPercent}>{book.progress}%</span>
                  <div style={styles.bookTrack}>
                    <div style={{ ...styles.bookFill, width: `${book.progress}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quests Section */}
      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <h2 style={styles.cardTitle}>Intellectual Quests & Study Blocks</h2>
          <span style={styles.badgeCount}>{academicTasks.length} Quests</span>
        </div>

        <div style={styles.taskList}>
          {academicTasks.length === 0 ? (
            <div style={styles.emptyNotice}>
              No academic quests logged today. Click "+ New Academic Quest" to add one!
            </div>
          ) : (
            academicTasks.map((task) => {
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
                        <Clock size={11} /> {task.duration || "45 min"}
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
        defaultSphereId="academic"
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
    background: "radial-gradient(circle at top right, rgba(59, 130, 246, 0.15) 0%, rgba(15, 23, 42, 0.8) 100%)",
    border: "1px solid rgba(59, 130, 246, 0.25)",
    boxShadow: "0 15px 35px -10px rgba(0, 0, 0, 0.6), 0 0 30px rgba(59, 130, 246, 0.1)",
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
    background: "rgba(59, 130, 246, 0.15)",
    border: "1px solid rgba(59, 130, 246, 0.35)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 0 20px rgba(59, 130, 246, 0.25)",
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
    background: "rgba(59, 130, 246, 0.2)",
    color: "#93c5fd",
    border: "1px solid rgba(59, 130, 246, 0.4)",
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
    background: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    color: "#ffffff",
    fontWeight: 700,
    fontSize: "0.85rem",
    cursor: "pointer",
    boxShadow: "0 4px 15px rgba(59, 130, 246, 0.35)",
  },
  terminalGrid: {
    display: "grid",
    gridTemplateColumns: "1.2fr 1fr",
    gap: "18px",
    marginBottom: "24px",
  },
  timerCard: {
    padding: "24px",
    borderRadius: "20px",
    background: "rgba(15, 23, 42, 0.65)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    gap: "16px",
  },
  timerHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "8px",
  },
  timerLabel: {
    fontSize: "0.82rem",
    color: "#94a3b8",
    fontWeight: 600,
  },
  timerPresets: {
    display: "flex",
    gap: "6px",
  },
  presetBtn: {
    background: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    color: "#94a3b8",
    padding: "4px 10px",
    borderRadius: "6px",
    fontSize: "0.72rem",
    fontWeight: 600,
    cursor: "pointer",
  },
  presetBtnActive: {
    background: "rgba(59, 130, 246, 0.2)",
    borderColor: "#3b82f6",
    color: "#ffffff",
  },
  clockDisplay: {
    textAlign: "center",
    padding: "16px 0",
  },
  digits: {
    fontSize: "3.6rem",
    fontWeight: 900,
    color: "#ffffff",
    letterSpacing: "-0.04em",
    lineHeight: 1,
    fontVariantNumeric: "tabular-nums",
    textShadow: "0 0 25px rgba(59, 130, 246, 0.4)",
  },
  flowStateText: {
    display: "block",
    fontSize: "0.72rem",
    color: "#00f0ff",
    fontWeight: 700,
    letterSpacing: "0.06em",
    marginTop: "8px",
  },
  timerControls: {
    display: "flex",
    gap: "10px",
  },
  playBtn: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    padding: "12px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    color: "#ffffff",
    fontWeight: 700,
    fontSize: "0.88rem",
    cursor: "pointer",
    boxShadow: "0 4px 15px rgba(59, 130, 246, 0.35)",
  },
  pauseBtn: {
    background: "linear-gradient(135deg, #f59e0b 0%, #b45309 100%)",
  },
  resetBtn: {
    background: "rgba(255, 255, 255, 0.06)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    color: "#94a3b8",
    padding: "12px 16px",
    borderRadius: "12px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  vaultCard: {
    padding: "24px",
    borderRadius: "20px",
    background: "rgba(15, 23, 42, 0.65)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  vaultHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  vaultTitle: {
    fontSize: "0.85rem",
    fontWeight: 700,
    color: "#cbd5e1",
  },
  bookList: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  bookItem: {
    padding: "10px",
    borderRadius: "10px",
    background: "rgba(11, 15, 25, 0.6)",
    border: "1px solid rgba(255, 255, 255, 0.05)",
  },
  bookInfo: {
    marginBottom: "6px",
  },
  bookName: {
    margin: "0 0 2px 0",
    fontSize: "0.82rem",
    fontWeight: 600,
    color: "#f8fafc",
  },
  bookAuthor: {
    fontSize: "0.7rem",
    color: "#64748b",
  },
  progressCol: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  bookPercent: {
    fontSize: "0.7rem",
    fontWeight: 700,
    color: "#3b82f6",
    width: "30px",
  },
  bookTrack: {
    flex: 1,
    height: "5px",
    borderRadius: "2.5px",
    background: "rgba(255, 255, 255, 0.08)",
    overflow: "hidden",
  },
  bookFill: {
    height: "100%",
    borderRadius: "2.5px",
    backgroundColor: "#3b82f6",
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
  badgeCount: {
    fontSize: "0.75rem",
    color: "#3b82f6",
    background: "rgba(59, 130, 246, 0.15)",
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
    borderLeft: "4px solid #3b82f6",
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
    backgroundColor: "#3b82f6",
    borderColor: "#3b82f6",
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
