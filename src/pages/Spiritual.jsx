import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { sound } from "../utils/audio";
import AddQuestModal from "../components/common/AddQuestModal";
import {
  Sparkles,
  Heart,
  Wind,
  Plus,
  Check,
  Clock,
  Play,
  Pause,
} from "lucide-react";

export default function Spiritual() {
  const { userTasks, toggleTask, currentUser, awardXp } = useApp();
  const [isAddQuestOpen, setIsAddQuestOpen] = useState(false);

  // Box Breathing cycle state
  const [isBreathingActive, setIsBreathingActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState("Inhale (4s)"); // Inhale, Hold, Exhale, Hold
  const [breathSeconds, setBreathSeconds] = useState(4);

  // Gratitude logs
  const [gratitude1, setGratitude1] = useState("");
  const [gratitude2, setGratitude2] = useState("");
  const [gratitude3, setGratitude3] = useState("");
  const [gratitudeSaved, setGratitudeSaved] = useState(false);

  const spiritualTasks = userTasks.filter((t) => t.sphereId === "spiritual");
  const todayStr = new Date().toLocaleDateString("en-CA");

  useEffect(() => {
    let interval = null;
    if (isBreathingActive) {
      interval = setInterval(() => {
        setBreathSeconds((prev) => {
          if (prev <= 1) {
            setBreathPhase((currentPhase) => {
              if (currentPhase.startsWith("Inhale")) return "Hold Full (4s)";
              if (currentPhase.startsWith("Hold Full")) return "Exhale (4s)";
              if (currentPhase.startsWith("Exhale")) return "Hold Empty (4s)";
              return "Inhale (4s)";
            });
            return 4;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isBreathingActive]);

  const toggleBreathing = () => {
    setIsBreathingActive(!isBreathingActive);
    sound.playVoicePing();
  };

  const handleSaveGratitude = (e) => {
    e.preventDefault();
    if (!gratitude1 && !gratitude2 && !gratitude3) return;
    setGratitudeSaved(true);
    sound.playQuestComplete();
    awardXp(25);
  };

  return (
    <div style={styles.page}>
      {/* Banner */}
      <div style={styles.banner}>
        <div style={styles.bannerLeft}>
          <div style={styles.iconCircle}>
            <Sparkles size={24} color="#ec4899" />
          </div>
          <div>
            <div style={styles.titleRow}>
              <h1 style={styles.title}>Spiritual Energy Hub</h1>
              <span style={styles.badge}>CROWN CHAKRA (SAHASRARA)</span>
            </div>
            <p style={styles.subtitle}>
              Transcendence, autonomic regulation, guided breathwork, and cosmic stillness for {currentUser.name}
            </p>
          </div>
        </div>

        <button style={styles.addQuestBtn} onClick={() => setIsAddQuestOpen(true)}>
          <Plus size={16} />
          <span>New Spiritual Quest</span>
        </button>
      </div>

      {/* Guided Breathwork & Gratitude Grid */}
      <div style={styles.twoColGrid}>
        {/* Box Breathing Pacer */}
        <div style={styles.pacerCard}>
          <div style={styles.pacerHeader}>
            <span style={styles.pacerLabel}>Box Breathing Autonomous Pacer</span>
            <Wind size={18} color="#ec4899" />
          </div>

          <div style={styles.breathingCircleContainer}>
            <div
              style={{
                ...styles.breathingCircle,
                transform: breathPhase.startsWith("Inhale")
                  ? "scale(1.3)"
                  : breathPhase.startsWith("Exhale")
                  ? "scale(0.85)"
                  : "scale(1.15)",
                borderColor: breathPhase.startsWith("Hold") ? "#00f0ff" : "#ec4899",
                boxShadow: breathPhase.startsWith("Hold")
                  ? "0 0 35px rgba(0, 240, 255, 0.4)"
                  : "0 0 35px rgba(236, 72, 153, 0.4)",
              }}
            >
              <span style={styles.breathSecondsNum}>{breathSeconds}</span>
              <span style={styles.breathPhaseText}>{breathPhase}</span>
            </div>
          </div>

          <button
            style={{
              ...styles.pacerActionBtn,
              ...(isBreathingActive ? styles.pacerActionBtnActive : {}),
            }}
            onClick={toggleBreathing}
          >
            {isBreathingActive ? <Pause size={16} /> : <Play size={16} />}
            <span>{isBreathingActive ? "Halt Breath Cycle" : "Initiate 4-4-4-4 Box Breathing"}</span>
          </button>
        </div>

        {/* Daily Gratitude Transmission */}
        <div style={styles.gratitudeCard}>
          <div style={styles.pacerHeader}>
            <span style={styles.pacerLabel}>Daily Gratitude Transmissions</span>
            <Heart size={18} color="#ec4899" />
          </div>

          <form onSubmit={handleSaveGratitude} style={styles.gratitudeForm}>
            <div>
              <span style={styles.inputPrefix}>1.</span>
              <input
                type="text"
                placeholder="What gift or blessing grounded you today?"
                value={gratitude1}
                onChange={(e) => setGratitude1(e.target.value)}
                style={styles.gratitudeInput}
              />
            </div>
            <div>
              <span style={styles.inputPrefix}>2.</span>
              <input
                type="text"
                placeholder="A person or relationship you cherish..."
                value={gratitude2}
                onChange={(e) => setGratitude2(e.target.value)}
                style={styles.gratitudeInput}
              />
            </div>
            <div>
              <span style={styles.inputPrefix}>3.</span>
              <input
                type="text"
                placeholder="A personal challenge that made you stronger..."
                value={gratitude3}
                onChange={(e) => setGratitude3(e.target.value)}
                style={styles.gratitudeInput}
              />
            </div>

            <div style={styles.gratitudeFooter}>
              {gratitudeSaved ? (
                <span style={styles.savedNotice}>✓ Gratitude enshrined. +25 Spiritual XP</span>
              ) : (
                <button type="submit" style={styles.saveGratitudeBtn}>
                  Enshrine Gratitude
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Spiritual Quests */}
      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <h2 style={styles.cardTitle}>Spiritual Quests & Cosmic Rituals</h2>
          <span style={styles.badgeCount}>{spiritualTasks.length} Quests</span>
        </div>

        <div style={styles.taskList}>
          {spiritualTasks.map((task) => {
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
                      <Clock size={11} /> {task.duration || "25 min"}
                    </span>
                    <span style={styles.xpTag}>+{task.xp || 25} XP</span>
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
          })}
        </div>
      </div>

      <AddQuestModal
        isOpen={isAddQuestOpen}
        onClose={() => setIsAddQuestOpen(false)}
        defaultSphereId="spiritual"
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
    background: "radial-gradient(circle at top right, rgba(236, 72, 153, 0.15) 0%, rgba(15, 23, 42, 0.8) 100%)",
    border: "1px solid rgba(236, 72, 153, 0.25)",
    boxShadow: "0 15px 35px -10px rgba(0, 0, 0, 0.6), 0 0 30px rgba(236, 72, 153, 0.1)",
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
    background: "rgba(236, 72, 153, 0.15)",
    border: "1px solid rgba(236, 72, 153, 0.35)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 0 20px rgba(236, 72, 153, 0.25)",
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
    background: "rgba(236, 72, 153, 0.2)",
    color: "#f472b6",
    border: "1px solid rgba(236, 72, 153, 0.4)",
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
    background: "linear-gradient(135deg, #ec4899 0%, #be185d 100%)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    color: "#ffffff",
    fontWeight: 700,
    fontSize: "0.85rem",
    cursor: "pointer",
    boxShadow: "0 4px 15px rgba(236, 72, 153, 0.35)",
  },
  twoColGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "20px",
    marginBottom: "24px",
  },
  pacerCard: {
    padding: "24px",
    borderRadius: "20px",
    background: "rgba(15, 23, 42, 0.65)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "16px",
  },
  pacerHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
  },
  pacerLabel: {
    fontSize: "0.85rem",
    color: "#cbd5e1",
    fontWeight: 600,
  },
  breathingCircleContainer: {
    padding: "20px 0",
  },
  breathingCircle: {
    width: "130px",
    height: "130px",
    borderRadius: "50%",
    border: "3px solid #ec4899",
    background: "radial-gradient(circle, rgba(236, 72, 153, 0.15) 0%, transparent 70%)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    transition: "all 1s cubic-bezier(0.16, 1, 0.3, 1)",
  },
  breathSecondsNum: {
    fontSize: "2.4rem",
    fontWeight: 900,
    color: "#ffffff",
    lineHeight: 1,
  },
  breathPhaseText: {
    fontSize: "0.72rem",
    color: "#cbd5e1",
    fontWeight: 700,
    marginTop: "4px",
  },
  pacerActionBtn: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    padding: "10px",
    borderRadius: "10px",
    background: "linear-gradient(135deg, #ec4899 0%, #be185d 100%)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    color: "#ffffff",
    fontWeight: 700,
    fontSize: "0.85rem",
    cursor: "pointer",
  },
  pacerActionBtnActive: {
    background: "linear-gradient(135deg, #f59e0b 0%, #b45309 100%)",
  },
  gratitudeCard: {
    padding: "24px",
    borderRadius: "20px",
    background: "rgba(15, 23, 42, 0.65)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  gratitudeForm: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  inputPrefix: {
    fontSize: "0.82rem",
    fontWeight: 700,
    color: "#ec4899",
    marginRight: "6px",
  },
  gratitudeInput: {
    width: "calc(100% - 24px)",
    background: "#090d16",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "8px",
    color: "#ffffff",
    padding: "8px 12px",
    fontSize: "0.82rem",
    outline: "none",
  },
  gratitudeFooter: {
    marginTop: "8px",
    textAlign: "right",
  },
  savedNotice: {
    fontSize: "0.8rem",
    color: "#10b981",
    fontWeight: 700,
  },
  saveGratitudeBtn: {
    padding: "8px 16px",
    borderRadius: "8px",
    background: "rgba(236, 72, 153, 0.15)",
    border: "1px solid rgba(236, 72, 153, 0.35)",
    color: "#f472b6",
    fontSize: "0.82rem",
    fontWeight: 600,
    cursor: "pointer",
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
    color: "#ec4899",
    background: "rgba(236, 72, 153, 0.15)",
    padding: "2px 8px",
    borderRadius: "9999px",
    fontWeight: 700,
  },
  taskList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  taskCard: {
    display: "flex",
    alignItems: "flex-start",
    gap: "14px",
    padding: "16px",
    borderRadius: "16px",
    background: "rgba(11, 15, 25, 0.75)",
    border: "1px solid rgba(255, 255, 255, 0.07)",
    borderLeft: "4px solid #ec4899",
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
    backgroundColor: "#ec4899",
    borderColor: "#ec4899",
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
