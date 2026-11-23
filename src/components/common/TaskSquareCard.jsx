import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { SPHERES } from "../../data/sphereConfig";
import {
  Check,
  Clock,
  Sparkles,
  Camera,
  Trash2,
  Plus,
  ChevronDown,
  ChevronUp,
  Layers,
} from "lucide-react";

const USER_META = {
  charlee: { id: "charlee", name: "Charlie", avatar: "🛡️", color: "#10b981", tag: "Student" },
  evelyn: { id: "evelyn", name: "Evie", avatar: "⚡", color: "#3b82f6", tag: "Student" },
  sahil: { id: "sahil", name: "Sahil", avatar: "👑", color: "#a855f7", tag: "Supervisor" },
  gloria: { id: "gloria", name: "Gloria", avatar: "🌸", color: "#ec4899", tag: "Supervisor" },
  all: { id: "all", name: "Whole Family", avatar: "👨‍👩‍👧‍👦", color: "#00f0ff", tag: "Family" },
};

export default function TaskSquareCard({ task }) {
  const {
    toggleTask,
    toggleSubtask,
    addSubtask,
    deleteTask,
    openScannerForTask,
    canManageTasks,
  } = useApp();

  const [newSubtaskTitle, setNewSubtaskTitle] = useState("");
  const [isAddingSubtask, setIsAddingSubtask] = useState(false);

  const sphere = SPHERES[task.sphereId] || SPHERES.physical;
  const todayStr = new Date().toLocaleDateString("en-CA");
  const isCompleted =
    task.status === "completed" ||
    (task.completionDates && task.completionDates.includes(todayStr));

  const subtasks = task.subtasks || [];
  const completedSubtasksCount = subtasks.filter((s) => s.completed).length;
  const progressRatio =
    subtasks.length > 0 ? Math.round((completedSubtasksCount / subtasks.length) * 100) : isCompleted ? 100 : 0;

  const assignee = USER_META[task.userId] || { id: task.userId, name: task.userId || "Assignee", avatar: "👤", color: "#94a3b8" };
  const assigner = task.assignedBy ? USER_META[task.assignedBy] : null;

  const handleAddSubtaskSubmit = (e) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;
    addSubtask(task.id, newSubtaskTitle.trim());
    setNewSubtaskTitle("");
    setIsAddingSubtask(false);
  };

  return (
    <div
      style={{
        ...styles.squareCard,
        ...(isCompleted ? styles.squareCardCompleted : {}),
        borderColor: isCompleted ? "rgba(16, 185, 129, 0.4)" : `${sphere.color}40`,
        boxShadow: isCompleted
          ? "0 4px 20px rgba(16, 185, 129, 0.15)"
          : `0 4px 20px -5px ${sphere.glowColor}`,
      }}
    >
      {/* Top Header Row with Sphere, Assignee Pill, Points and Delete */}
      <div style={styles.topRow}>
        <div style={styles.topLeftPills}>
          <div style={styles.spherePill}>
            <span style={{ ...styles.sphereDot, backgroundColor: sphere.color }} />
            <span style={{ ...styles.sphereName, color: sphere.accentLight }}>
              {sphere.shortName}
            </span>
          </div>

          {/* Assignee Badge */}
          <div
            style={{
              ...styles.assigneeBadge,
              borderColor: `${assignee.color}50`,
              backgroundColor: `${assignee.color}15`,
            }}
            title={assigner ? `Assigned to ${assignee.name} by ${assigner.name}` : `Assigned to ${assignee.name}`}
          >
            <span style={styles.assigneeEmoji}>{assignee.avatar}</span>
            <span style={{ ...styles.assigneeText, color: assignee.color }}>
              {assignee.name}
            </span>
            {assigner && assigner.id !== assignee.id && (
              <span style={styles.assignerByText} title={`Assigned by ${assigner.name}`}>
                by {assigner.avatar}
              </span>
            )}
          </div>

          {/* Quest Type Tag */}
          {task.frequency && (
            <span style={styles.typeBadge}>
              {task.frequency === "Daily"
                ? "⚡ Daily"
                : task.frequency === "Weekly"
                ? "🏆 Weekly"
                : task.frequency === "Routine"
                ? "🔄 Routine"
                : "🎯 Mission"}
            </span>
          )}
        </div>

        <div style={styles.topRightActions}>
          <span style={styles.xpBadge}>+{task.xp || 25} XP</span>
          {canManageTasks && (
            <button
              style={styles.deleteBtn}
              onClick={() => deleteTask(task.id)}
              title="Delete Quest (Supervisor Only)"
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      </div>

      {/* Main Parent Task Header */}
      <div style={styles.mainContent}>
        <div style={styles.titleRow}>
          <button
            style={{
              ...styles.parentCheckBtn,
              ...(isCompleted ? { backgroundColor: sphere.color, borderColor: sphere.color } : {}),
            }}
            onClick={() => toggleTask(task.id)}
            title={isCompleted ? "Mark incomplete" : "Complete entire quest"}
          >
            {isCompleted && <Check size={14} color="#ffffff" strokeWidth={3} />}
          </button>
          <h3
            style={{
              ...styles.taskTitle,
              ...(isCompleted ? styles.taskTitleCompleted : {}),
            }}
            onClick={() => toggleTask(task.id)}
          >
            {task.title}
          </h3>
        </div>

        {task.description && (
          <p style={styles.taskDesc}>{task.description}</p>
        )}

        {/* Progress Bar if Subtasks exist */}
        {subtasks.length > 0 && (
          <div style={styles.subtaskProgressWrap}>
            <div style={styles.progressLabelRow}>
              <span style={styles.subtaskCountLabel}>
                <Layers size={11} style={{ marginRight: 3 }} />
                {completedSubtasksCount} of {subtasks.length} sub-tasks
              </span>
              <span style={{ ...styles.progressPercent, color: sphere.color }}>
                {progressRatio}%
              </span>
            </div>
            <div style={styles.progressBarTrack}>
              <div
                style={{
                  ...styles.progressBarFill,
                  width: `${progressRatio}%`,
                  backgroundColor: isCompleted ? "#10b981" : sphere.color,
                }}
              />
            </div>
          </div>
        )}

        {/* Subtasks Checklist */}
        <div style={styles.subtaskList}>
          {subtasks.map((st) => (
            <div
              key={st.id}
              style={{
                ...styles.subtaskItem,
                ...(st.completed ? styles.subtaskItemCompleted : {}),
              }}
              onClick={() => toggleSubtask(task.id, st.id)}
            >
              <div
                style={{
                  ...styles.subtaskCheck,
                  ...(st.completed ? { backgroundColor: sphere.color, borderColor: sphere.color } : {}),
                }}
              >
                {st.completed && <Check size={10} color="#ffffff" strokeWidth={3} />}
              </div>
              <span
                style={{
                  ...styles.subtaskText,
                  ...(st.completed ? styles.subtaskTextCompleted : {}),
                }}
              >
                {st.title}
              </span>
            </div>
          ))}

          {/* Inline Add Subtask */}
          {isAddingSubtask ? (
            <form onSubmit={handleAddSubtaskSubmit} style={styles.addSubtaskForm}>
              <input
                type="text"
                autoFocus
                placeholder="Sub-task name..."
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                style={styles.subtaskInput}
              />
              <div style={styles.addSubtaskActions}>
                <button type="submit" style={styles.subtaskSaveBtn}>
                  Add
                </button>
                <button
                  type="button"
                  style={styles.subtaskCancelBtn}
                  onClick={() => setIsAddingSubtask(false)}
                >
                  ✕
                </button>
              </div>
            </form>
          ) : (
            <button
              style={styles.addSubtaskToggleBtn}
              onClick={() => setIsAddingSubtask(true)}
            >
              <Plus size={11} />
              <span>Add sub-task</span>
            </button>
          )}
        </div>
      </div>

      {/* Square Card Bottom Footer */}
      <div style={styles.bottomRow}>
        <div style={styles.durationPill}>
          <Clock size={11} />
          <span>{task.duration || "15m"}</span>
        </div>

        {task.requiresProof && !isCompleted && (
          <button
            style={styles.proofBtn}
            onClick={() => openScannerForTask(task)}
            title="Upload photo proof to verify with AI"
          >
            <Camera size={12} />
            <span>AI Proof</span>
          </button>
        )}
      </div>
    </div>
  );
}

const styles = {
  squareCard: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    aspectRatio: "1 / 1",
    minHeight: "260px",
    padding: "16px",
    borderRadius: "20px",
    background: "rgba(11, 15, 25, 0.8)",
    backdropFilter: "blur(14px)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    boxShadow: "0 8px 24px -6px rgba(0, 0, 0, 0.6)",
    transition: "transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s ease, border-color 0.2s ease",
    overflow: "hidden",
  },
  squareCardCompleted: {
    background: "rgba(11, 15, 25, 0.5)",
    opacity: 0.85,
  },
  topRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "10px",
    flexShrink: 0,
    gap: "6px",
  },
  topLeftPills: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    flexWrap: "wrap",
    minWidth: 0,
  },
  assigneeBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    padding: "2px 7px",
    borderRadius: "6px",
    border: "1px solid",
  },
  assigneeEmoji: {
    fontSize: "0.74rem",
    lineHeight: 1,
  },
  assigneeText: {
    fontSize: "0.68rem",
    fontWeight: 800,
    letterSpacing: "0.02em",
  },
  assignerByText: {
    fontSize: "0.6rem",
    color: "#94a3b8",
    marginLeft: "2px",
  },
  typeBadge: {
    fontSize: "0.64rem",
    fontWeight: 700,
    padding: "2px 6px",
    borderRadius: "5px",
    backgroundColor: "rgba(255, 255, 255, 0.06)",
    color: "#cbd5e1",
    border: "1px solid rgba(255, 255, 255, 0.08)",
  },
  spherePill: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    background: "rgba(255, 255, 255, 0.05)",
    padding: "2px 8px",
    borderRadius: "6px",
  },
  sphereDot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
  },
  sphereName: {
    fontSize: "0.68rem",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.04em",
  },
  topRightActions: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  xpBadge: {
    fontSize: "0.68rem",
    fontWeight: 700,
    color: "#00f0ff",
    background: "rgba(0, 240, 255, 0.1)",
    padding: "2px 6px",
    borderRadius: "4px",
  },
  deleteBtn: {
    background: "transparent",
    border: "none",
    color: "#64748b",
    padding: "4px",
    cursor: "pointer",
    borderRadius: "4px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  mainContent: {
    flex: 1,
    minHeight: 0,
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    overflowY: "auto",
    paddingRight: "2px",
  },
  titleRow: {
    display: "flex",
    alignItems: "flex-start",
    gap: "8px",
  },
  parentCheckBtn: {
    width: "20px",
    height: "20px",
    borderRadius: "6px",
    border: "2px solid rgba(255, 255, 255, 0.25)",
    background: "transparent",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    flexShrink: 0,
    marginTop: "1px",
    transition: "all 0.2s ease",
  },
  taskTitle: {
    margin: 0,
    fontSize: "0.92rem",
    fontWeight: 700,
    color: "#ffffff",
    cursor: "pointer",
    lineHeight: 1.25,
  },
  taskTitleCompleted: {
    textDecoration: "line-through",
    color: "#94a3b8",
  },
  taskDesc: {
    margin: 0,
    fontSize: "0.74rem",
    color: "#94a3b8",
    lineHeight: 1.3,
  },
  subtaskProgressWrap: {
    margin: "4px 0",
  },
  progressLabelRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: "0.68rem",
    marginBottom: "3px",
  },
  subtaskCountLabel: {
    color: "#94a3b8",
    display: "flex",
    alignItems: "center",
  },
  progressPercent: {
    fontWeight: 700,
  },
  progressBarTrack: {
    height: "4px",
    borderRadius: "2px",
    background: "rgba(255, 255, 255, 0.08)",
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: "2px",
    transition: "width 0.3s ease",
  },
  subtaskList: {
    display: "flex",
    flexDirection: "column",
    gap: "5px",
    marginTop: "2px",
  },
  subtaskItem: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    padding: "4px 6px",
    borderRadius: "6px",
    background: "rgba(255, 255, 255, 0.03)",
    cursor: "pointer",
    transition: "background 0.15s ease",
  },
  subtaskItemCompleted: {
    opacity: 0.65,
  },
  subtaskCheck: {
    width: "14px",
    height: "14px",
    borderRadius: "4px",
    border: "1.5px solid rgba(255, 255, 255, 0.3)",
    background: "transparent",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  subtaskText: {
    fontSize: "0.74rem",
    color: "#cbd5e1",
    lineHeight: 1.2,
  },
  subtaskTextCompleted: {
    textDecoration: "line-through",
    color: "#64748b",
  },
  addSubtaskForm: {
    display: "flex",
    gap: "4px",
    marginTop: "4px",
  },
  subtaskInput: {
    flex: 1,
    background: "#090d16",
    border: "1px solid rgba(255, 255, 255, 0.15)",
    borderRadius: "6px",
    color: "#ffffff",
    padding: "3px 6px",
    fontSize: "0.72rem",
    outline: "none",
  },
  addSubtaskActions: {
    display: "flex",
    gap: "3px",
  },
  subtaskSaveBtn: {
    background: "#7c3aed",
    border: "none",
    color: "#ffffff",
    padding: "2px 8px",
    borderRadius: "6px",
    fontSize: "0.7rem",
    fontWeight: 600,
    cursor: "pointer",
  },
  subtaskCancelBtn: {
    background: "rgba(255, 255, 255, 0.08)",
    border: "none",
    color: "#94a3b8",
    padding: "2px 6px",
    borderRadius: "6px",
    fontSize: "0.7rem",
    cursor: "pointer",
  },
  addSubtaskToggleBtn: {
    background: "none",
    border: "none",
    color: "#64748b",
    fontSize: "0.68rem",
    fontWeight: 600,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "4px",
    padding: "3px 4px",
    borderRadius: "4px",
    marginTop: "2px",
  },
  bottomRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderTop: "1px solid rgba(255, 255, 255, 0.06)",
    paddingTop: "10px",
    marginTop: "10px",
    flexShrink: 0,
  },
  durationPill: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    fontSize: "0.7rem",
    color: "#94a3b8",
  },
  proofBtn: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    padding: "4px 8px",
    borderRadius: "6px",
    background: "rgba(168, 85, 247, 0.15)",
    border: "1px solid rgba(168, 85, 247, 0.35)",
    color: "#d8b4fe",
    fontSize: "0.7rem",
    fontWeight: 600,
    cursor: "pointer",
  },
};
