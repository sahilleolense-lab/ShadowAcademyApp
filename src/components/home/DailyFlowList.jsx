import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { SPHERES, SPHERE_LIST } from "../../data/sphereConfig";
import { sound } from "../../utils/audio";
import {
  CheckCircle2,
  Circle,
  Clock,
  Sparkles,
  Camera,
  Trash2,
  Filter,
  Check,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

export default function DailyFlowList({ onOpenAddModal }) {
  const {
    todayTasks,
    toggleTask,
    deleteTask,
    openScannerForTask,
  } = useApp();

  const [activeFilter, setActiveFilter] = useState("all");

  const filteredTasks = todayTasks.filter((task) => {
    if (activeFilter === "all") return true;
    return task.sphereId === activeFilter;
  });

  const todayStr = new Date().toLocaleDateString("en-CA");

  return (
    <div style={styles.container}>
      {/* Header & Sphere Filter Pills */}
      <div style={styles.header}>
        <div style={styles.titleWrap}>
          <h3 style={styles.title}>Daily Flow Quests</h3>
          <span style={styles.countBadge}>{filteredTasks.length} Available</span>
        </div>

        {/* Sphere Filters */}
        <div style={styles.filterScroll}>
          <button
            style={{
              ...styles.filterBtn,
              ...(activeFilter === "all" ? styles.filterBtnActive : {}),
            }}
            onClick={() => {
              setActiveFilter("all");
              sound.playClick();
            }}
          >
            All Quests
          </button>
          {SPHERE_LIST.map((sphere) => {
            const isActive = activeFilter === sphere.id;
            return (
              <button
                key={sphere.id}
                style={{
                  ...styles.filterBtn,
                  ...(isActive ? { borderColor: sphere.color, backgroundColor: "rgba(255,255,255,0.12)" } : {}),
                }}
                onClick={() => {
                  setActiveFilter(sphere.id);
                  sound.playClick();
                }}
              >
                <span style={{ ...styles.sphereDot, backgroundColor: sphere.color }} />
                <span>{sphere.shortName}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quest Cards List */}
      <div style={styles.taskList}>
        {filteredTasks.length === 0 ? (
          <div style={styles.emptyState}>
            <p style={styles.emptyText}>No quests found for this sphere filter today.</p>
            <button
              style={styles.addBtn}
              onClick={() => {
                sound.playClick();
                if (onOpenAddModal) onOpenAddModal();
              }}
            >
              + Create New Quest
            </button>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const sphere = SPHERES[task.sphereId] || SPHERES.physical;
            const isCompleted =
              task.status === "completed" ||
              (task.completionDates && task.completionDates.includes(todayStr));

            return (
              <div
                key={task.id}
                style={{
                  ...styles.taskCard,
                  ...(isCompleted ? styles.taskCardCompleted : {}),
                  borderLeftColor: sphere.color,
                }}
              >
                <div style={styles.taskMainRow}>
                  {/* Checkbox */}
                  <button
                    style={{
                      ...styles.checkBtn,
                      ...(isCompleted ? { backgroundColor: sphere.color, borderColor: sphere.color } : {}),
                    }}
                    onClick={() => toggleTask(task.id)}
                    title={isCompleted ? "Mark incomplete" : "Complete quest"}
                  >
                    {isCompleted && <Check size={14} color="#ffffff" strokeWidth={3} />}
                  </button>

                  {/* Task details */}
                  <div style={styles.taskBody}>
                    <div style={styles.metaRow}>
                      <span
                        style={{
                          ...styles.spherePill,
                          color: sphere.accentLight,
                          backgroundColor: `${sphere.color}22`,
                          borderColor: `${sphere.color}55`,
                        }}
                      >
                        {sphere.name}
                      </span>
                      <span style={styles.durationPill}>
                        <Clock size={11} /> {task.duration || "15m"}
                      </span>
                      <span style={styles.xpPill}>+{task.xp || 25} XP</span>
                      {task.priority === "high" && (
                        <span style={styles.highPriorityPill}>High Priority</span>
                      )}
                    </div>

                    <h4
                      style={{
                        ...styles.taskTitle,
                        ...(isCompleted ? styles.taskTitleCompleted : {}),
                      }}
                      onClick={() => toggleTask(task.id)}
                    >
                      {task.title}
                    </h4>

                    {task.description && (
                      <p style={styles.taskDesc}>{task.description}</p>
                    )}
                  </div>

                  {/* Right Actions */}
                  <div style={styles.taskRightActions}>
                    {task.requiresProof && !isCompleted && (
                      <button
                        style={styles.scanProofBtn}
                        onClick={() => openScannerForTask(task)}
                        title="Upload/Scan Photo Proof with AI to auto-complete and earn bonus XP"
                      >
                        <Camera size={14} />
                        <span>AI Proof</span>
                      </button>
                    )}

                    <button
                      style={styles.deleteBtn}
                      onClick={() => deleteTask(task.id)}
                      title="Delete Quest"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* Extra Notes expandable if available */}
                {task.notes && (
                  <div style={styles.notesRow}>
                    <span style={styles.notesPrefix}>Notes:</span> {task.notes}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    borderRadius: "24px",
    background: "rgba(15, 23, 42, 0.65)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    padding: "24px",
    boxShadow: "0 15px 35px -10px rgba(0, 0, 0, 0.6)",
  },
  header: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
    marginBottom: "20px",
    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
    paddingBottom: "16px",
  },
  titleWrap: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    margin: 0,
    fontSize: "1.15rem",
    fontWeight: 700,
    color: "#ffffff",
  },
  countBadge: {
    fontSize: "0.75rem",
    fontWeight: 700,
    color: "#00f0ff",
    background: "rgba(0, 240, 255, 0.1)",
    border: "1px solid rgba(0, 240, 255, 0.25)",
    padding: "2px 8px",
    borderRadius: "9999px",
  },
  filterScroll: {
    display: "flex",
    gap: "8px",
    overflowX: "auto",
    paddingBottom: "4px",
  },
  filterBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "6px 12px",
    borderRadius: "10px",
    background: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    color: "#cbd5e1",
    fontSize: "0.78rem",
    fontWeight: 600,
    cursor: "pointer",
    whiteSpace: "nowrap",
    transition: "all 0.2s ease",
  },
  filterBtnActive: {
    background: "rgba(255, 255, 255, 0.14)",
    borderColor: "rgba(255, 255, 255, 0.3)",
    color: "#ffffff",
  },
  sphereDot: {
    width: "7px",
    height: "7px",
    borderRadius: "50%",
  },
  taskList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  emptyState: {
    textAlign: "center",
    padding: "36px 20px",
  },
  emptyText: {
    color: "#94a3b8",
    fontSize: "0.88rem",
    marginBottom: "12px",
  },
  addBtn: {
    background: "rgba(255, 255, 255, 0.08)",
    border: "1px solid rgba(255, 255, 255, 0.15)",
    color: "#ffffff",
    padding: "8px 16px",
    borderRadius: "10px",
    fontSize: "0.82rem",
    fontWeight: 600,
    cursor: "pointer",
  },
  taskCard: {
    padding: "16px",
    borderRadius: "16px",
    background: "rgba(11, 15, 25, 0.75)",
    border: "1px solid rgba(255, 255, 255, 0.07)",
    borderLeftWidth: "4px",
    transition: "all 0.2s ease",
  },
  taskCardCompleted: {
    opacity: 0.65,
    background: "rgba(11, 15, 25, 0.45)",
  },
  taskMainRow: {
    display: "flex",
    alignItems: "flex-start",
    gap: "14px",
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
    transition: "all 0.2s ease",
  },
  taskBody: {
    flex: 1,
    minWidth: 0,
  },
  metaRow: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "6px",
    marginBottom: "6px",
  },
  spherePill: {
    fontSize: "0.68rem",
    fontWeight: 700,
    padding: "2px 8px",
    borderRadius: "6px",
    border: "1px solid transparent",
    letterSpacing: "0.04em",
  },
  durationPill: {
    fontSize: "0.7rem",
    color: "#94a3b8",
    display: "flex",
    alignItems: "center",
    gap: "3px",
  },
  xpPill: {
    fontSize: "0.68rem",
    fontWeight: 700,
    color: "#00f0ff",
    background: "rgba(0, 240, 255, 0.1)",
    padding: "2px 6px",
    borderRadius: "4px",
  },
  highPriorityPill: {
    fontSize: "0.65rem",
    fontWeight: 700,
    color: "#f87171",
    background: "rgba(239, 68, 68, 0.15)",
    padding: "1px 5px",
    borderRadius: "4px",
  },
  taskTitle: {
    margin: "0 0 4px 0",
    fontSize: "0.95rem",
    fontWeight: 600,
    color: "#f8fafc",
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
    lineHeight: 1.4,
  },
  taskRightActions: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flexShrink: 0,
  },
  scanProofBtn: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    padding: "6px 10px",
    borderRadius: "8px",
    background: "rgba(168, 85, 247, 0.15)",
    border: "1px solid rgba(168, 85, 247, 0.35)",
    color: "#d8b4fe",
    fontSize: "0.75rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  deleteBtn: {
    background: "transparent",
    border: "none",
    color: "#64748b",
    padding: "6px",
    cursor: "pointer",
    borderRadius: "6px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  notesRow: {
    marginTop: "10px",
    paddingTop: "8px",
    borderTop: "1px solid rgba(255, 255, 255, 0.05)",
    fontSize: "0.75rem",
    color: "#94a3b8",
  },
  notesPrefix: {
    color: "#cbd5e1",
    fontWeight: 600,
  },
};
