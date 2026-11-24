import React from "react";
import { useApp } from "../../context/AppContext";
import { sound } from "../../utils/audio";
import {
  Flame,
  Award,
  Zap,
  Mic,
  ScanLine,
  Plus,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

export default function DailyScoreHero({ onOpenAddModal }) {
  const {
    currentUser,
    dailyScoreData,
    setIsScannerOpen,
    setIsVoiceOpen,
    canManageTasks,
    openNewTaskModal,
  } = useApp();

  const xpProgress = (currentUser.totalXp % 300) / 3; // percentage to next level (300 XP per level)
  const xpNeeded = 300 - (currentUser.totalXp % 300);

  return (
    <div style={styles.container}>
      {/* Background radial glow */}
      <div style={styles.radialGlow} />

      <div style={styles.contentGrid}>
        {/* Left: User Identity & Rank */}
        <div style={styles.identityCol}>
          <div style={styles.userTitleRow}>
            <span style={styles.avatarIcon}>{currentUser.avatar}</span>
            <div>
              <div style={styles.nameRow}>
                <h1 style={styles.userName}>{currentUser.name}</h1>
                <span style={styles.levelTag}>LEVEL {currentUser.level}</span>
              </div>
              <p style={styles.userRankText}>{dailyScoreData.rank} • {currentUser.title}</p>
            </div>
          </div>

          <p style={styles.bioText}>{currentUser.bio}</p>

          {/* XP Progress Bar */}
          <div style={styles.xpBlock}>
            <div style={styles.xpLabelRow}>
              <span style={styles.xpLabel}>Cognitive XP Progress</span>
              <span style={styles.xpValue}>
                {currentUser.totalXp} XP <span style={styles.xpNeeded}>({xpNeeded} to Level {currentUser.level + 1})</span>
              </span>
            </div>
            <div style={styles.xpTrack}>
              <div style={{ ...styles.xpFill, width: `${Math.min(100, xpProgress)}%` }} />
            </div>
          </div>
        </div>

        {/* Center: Daily Life Score Circular Ring */}
        <div style={styles.scoreCol}>
          <div style={styles.scoreRingWrap}>
            <svg style={styles.svgRing} viewBox="0 0 140 140">
              <circle
                cx="70"
                cy="70"
                r="58"
                fill="none"
                stroke="rgba(255, 255, 255, 0.08)"
                strokeWidth="10"
              />
              <circle
                cx="70"
                cy="70"
                r="58"
                fill="none"
                stroke="url(#scoreGradient)"
                strokeWidth="10"
                strokeDasharray="364"
                strokeDashoffset={364 - (364 * dailyScoreData.score) / 100}
                strokeLinecap="round"
                transform="rotate(-90 70 70)"
                style={{ transition: "stroke-dashoffset 0.8s cubic-bezier(0.16, 1, 0.3, 1)" }}
              />
              <defs>
                <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="50%" stopColor="#00f0ff" />
                  <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
              </defs>
            </svg>

            <div style={styles.scoreInside}>
              <span style={styles.scoreNumber}>{dailyScoreData.score}</span>
              <span style={styles.scoreLabel}>DAILY SCORE</span>
            </div>
          </div>

          <div style={styles.questCounter}>
            <span style={styles.questCounterText}>
              {dailyScoreData.completedCount} of {dailyScoreData.totalCount} Quests Done
            </span>
          </div>
        </div>

        {/* Right: Quick Action Hub */}
        <div style={styles.actionCol}>
          <div style={styles.streakCard}>
            <div style={styles.streakIconWrap}>
              <Flame size={24} color="#f59e0b" />
            </div>
            <div>
              <span style={styles.streakNumber}>{currentUser.streak} Days</span>
              <span style={styles.streakLabel}>Unbroken Mastery Streak</span>
            </div>
          </div>

          <div style={styles.quickActionButtons}>
            <button
              style={styles.actionBtnVoice}
              onClick={() => {
                sound.playVoicePing();
                setIsVoiceOpen(true);
              }}
            >
              <Mic size={16} />
              <span>Voice Log</span>
            </button>

            <button
              style={styles.actionBtnScan}
              onClick={() => {
                sound.playLaserScan();
                setIsScannerOpen(true);
              }}
            >
              <ScanLine size={16} />
              <span>AI Scan</span>
            </button>

            {canManageTasks && (
              <button
                style={styles.actionBtnAdd}
                onClick={() => {
                  sound.playClick();
                  openNewTaskModal("physical", "charlee");
                }}
                title="Assign Family Quest"
              >
                <Plus size={16} />
                <span>+ New Task</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    position: "relative",
    borderRadius: "24px",
    background: "rgba(12, 18, 36, 0.68)",
    backdropFilter: "blur(28px) saturate(180%)",
    WebkitBackdropFilter: "blur(28px) saturate(180%)",
    border: "1px solid rgba(255, 255, 255, 0.14)",
    boxShadow: "0 18px 45px -10px rgba(0, 0, 0, 0.75), inset 0 1px 1px 0 rgba(255, 255, 255, 0.2)",
    padding: "24px 28px",
    marginBottom: "28px",
    overflow: "hidden",
  },
  radialGlow: {
    position: "absolute",
    top: "-50%",
    left: "30%",
    width: "400px",
    height: "300px",
    background: "radial-gradient(circle, rgba(168, 85, 247, 0.18) 0%, transparent 70%)",
    filter: "blur(50px)",
    pointerEvents: "none",
  },
  contentGrid: {
    display: "grid",
    gridTemplateColumns: "1.4fr 1fr 1.2fr",
    gap: "24px",
    alignItems: "center",
  },
  identityCol: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  userTitleRow: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  avatarIcon: {
    fontSize: "2.4rem",
    width: "56px",
    height: "56px",
    borderRadius: "16px",
    background: "rgba(255, 255, 255, 0.06)",
    border: "1px solid rgba(255, 255, 255, 0.15)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  nameRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  userName: {
    margin: 0,
    fontSize: "1.5rem",
    fontWeight: 800,
    letterSpacing: "-0.02em",
    color: "#ffffff",
  },
  levelTag: {
    fontSize: "0.72rem",
    fontWeight: 800,
    padding: "2px 8px",
    borderRadius: "6px",
    background: "linear-gradient(135deg, rgba(168, 85, 247, 0.3), rgba(0, 240, 255, 0.3))",
    border: "1px solid rgba(0, 240, 255, 0.4)",
    color: "#00f0ff",
  },
  userRankText: {
    margin: "3px 0 0 0",
    fontSize: "0.85rem",
    color: "#a855f7",
    fontWeight: 600,
  },
  bioText: {
    margin: 0,
    fontSize: "0.82rem",
    color: "#94a3b8",
    lineHeight: 1.4,
  },
  xpBlock: {
    marginTop: "4px",
  },
  xpLabelRow: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "0.75rem",
    color: "#cbd5e1",
    marginBottom: "5px",
  },
  xpLabel: {
    fontWeight: 600,
  },
  xpValue: {
    fontWeight: 700,
    color: "#00f0ff",
  },
  xpNeeded: {
    color: "#64748b",
    fontWeight: 400,
  },
  xpTrack: {
    height: "6px",
    borderRadius: "3px",
    background: "rgba(255, 255, 255, 0.08)",
    overflow: "hidden",
  },
  xpFill: {
    height: "100%",
    borderRadius: "3px",
    background: "linear-gradient(90deg, #7c3aed 0%, #00f0ff 100%)",
  },
  scoreCol: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },
  scoreRingWrap: {
    position: "relative",
    width: "140px",
    height: "140px",
  },
  svgRing: {
    width: "100%",
    height: "100%",
    transform: "rotate(0deg)",
  },
  scoreInside: {
    position: "absolute",
    inset: 0,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },
  scoreNumber: {
    fontSize: "2.4rem",
    fontWeight: 900,
    letterSpacing: "-0.03em",
    color: "#ffffff",
    lineHeight: 1,
    textShadow: "0 0 20px rgba(0, 240, 255, 0.4)",
  },
  scoreLabel: {
    fontSize: "0.62rem",
    fontWeight: 800,
    letterSpacing: "0.1em",
    color: "#94a3b8",
    marginTop: "2px",
  },
  questCounter: {
    marginTop: "8px",
  },
  questCounterText: {
    fontSize: "0.8rem",
    fontWeight: 600,
    color: "#cbd5e1",
  },
  actionCol: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  streakCard: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px 16px",
    borderRadius: "14px",
    background: "rgba(245, 158, 11, 0.08)",
    border: "1px solid rgba(245, 158, 11, 0.25)",
  },
  streakIconWrap: {
    width: "42px",
    height: "42px",
    borderRadius: "10px",
    background: "rgba(245, 158, 11, 0.15)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  streakNumber: {
    display: "block",
    fontSize: "1.1rem",
    fontWeight: 800,
    color: "#f59e0b",
  },
  streakLabel: {
    display: "block",
    fontSize: "0.72rem",
    color: "#cbd5e1",
  },
  quickActionButtons: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    gap: "8px",
  },
  actionBtnVoice: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "6px",
    padding: "10px",
    borderRadius: "12px",
    background: "rgba(0, 240, 255, 0.08)",
    border: "1px solid rgba(0, 240, 255, 0.3)",
    color: "#00f0ff",
    fontSize: "0.8rem",
    fontWeight: 700,
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  actionBtnScan: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "6px",
    padding: "10px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, rgba(124, 58, 237, 0.3), rgba(79, 70, 229, 0.3))",
    border: "1px solid rgba(168, 85, 247, 0.4)",
    color: "#ffffff",
    fontSize: "0.8rem",
    fontWeight: 700,
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  actionBtnAdd: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "6px",
    padding: "10px",
    borderRadius: "12px",
    background: "rgba(255, 255, 255, 0.06)",
    border: "1px solid rgba(255, 255, 255, 0.15)",
    color: "#ffffff",
    fontSize: "0.8rem",
    fontWeight: 700,
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
};
