import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { SPHERES, SPHERE_LIST } from "../../data/sphereConfig";
import { sound } from "../../utils/audio";
import { Plus, X, Sparkles, Clock, AlertTriangle, ShieldCheck } from "lucide-react";

export default function AddQuestModal({ isOpen, onClose, defaultSphereId = "physical" }) {
  const { addTask, activeUserId } = useApp();

  const [sphereId, setSphereId] = useState(defaultSphereId);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("20 min");
  const [frequency, setFrequency] = useState("Daily");
  const [priority, setPriority] = useState("medium");
  const [xp, setXp] = useState(25);
  const [requiresProof, setRequiresProof] = useState(false);
  const [subtasksText, setSubtasksText] = useState("");
  const [notes, setNotes] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const parsedSubtasks = subtasksText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s, idx) => ({ id: `sub-${Date.now()}-${idx}`, title: s, completed: false }));

    addTask({
      userId: activeUserId,
      sphereId,
      title: title.trim(),
      description: description.trim(),
      duration,
      frequency,
      priority,
      xp: parseInt(xp) || 25,
      requiresProof,
      notes: notes.trim(),
      subtasks: parsedSubtasks,
    });

    onClose();
  };

  const currentSphere = SPHERES[sphereId] || SPHERES.physical;

  return (
    <div style={styles.backdrop} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div style={styles.header}>
          <div style={styles.titleWrap}>
            <div
              style={{
                ...styles.iconBadge,
                backgroundColor: `${currentSphere.color}22`,
                borderColor: `${currentSphere.color}55`,
              }}
            >
              <Plus size={18} color={currentSphere.color} />
            </div>
            <div>
              <h2 style={styles.title}>Forge New Life Quest</h2>
              <p style={styles.subtitle}>Define an intentional task to elevate your daily score</p>
            </div>
          </div>
          <button style={styles.closeBtn} onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {/* Sphere Selector */}
          <div>
            <label style={styles.label}>Target Energy Sphere / Chakra</label>
            <div style={styles.sphereGrid}>
              {SPHERE_LIST.map((s) => {
                const isSelected = s.id === sphereId;
                return (
                  <button
                    key={s.id}
                    type="button"
                    style={{
                      ...styles.sphereBtn,
                      ...(isSelected
                        ? {
                            borderColor: s.color,
                            backgroundColor: `${s.color}22`,
                            color: "#ffffff",
                          }
                        : {}),
                    }}
                    onClick={() => {
                      setSphereId(s.id);
                      sound.playClick();
                    }}
                  >
                    <span style={{ ...styles.sphereDot, backgroundColor: s.color }} />
                    <span>{s.shortName}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title */}
          <div>
            <label style={styles.label}>Quest Title *</label>
            <input
              type="text"
              required
              placeholder="e.g. 50 Kettlebell Swings & Mobility Flow"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={styles.input}
            />
          </div>

          {/* Description */}
          <div>
            <label style={styles.label}>Description / Standard of Mastery</label>
            <textarea
              rows={2}
              placeholder="Describe the intention, target metric, or standard for completion..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={styles.textarea}
            />
          </div>

          {/* Duration, Frequency, Priority Row */}
          <div style={styles.threeColRow}>
            <div>
              <label style={styles.label}>Duration</label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                style={styles.select}
              >
                <option value="10 min">10 min</option>
                <option value="15 min">15 min</option>
                <option value="20 min">20 min</option>
                <option value="30 min">30 min</option>
                <option value="45 min">45 min</option>
                <option value="60 min">60 min</option>
                <option value="90 min">90 min</option>
              </select>
            </div>

            <div>
              <label style={styles.label}>Recurrence</label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                style={styles.select}
              >
                <option value="Daily">Daily</option>
                <option value="Weekly">Weekly</option>
                <option value="Once">Once</option>
              </select>
            </div>

            <div>
              <label style={styles.label}>Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                style={styles.select}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          {/* Proof checkbox & XP */}
          <div style={styles.proofRow}>
            <label style={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={requiresProof}
                onChange={(e) => setRequiresProof(e.target.checked)}
                style={styles.checkbox}
              />
              <span>Require AI Photo Proof (unlocks camera scanner & bonus XP)</span>
            </label>

            <div style={styles.xpPill}>
              <Sparkles size={13} color="#00f0ff" />
              <select
                value={xp}
                onChange={(e) => setXp(Number(e.target.value))}
                style={{ background: "transparent", border: "none", color: "#00f0ff", fontWeight: 700 }}
              >
                <option value={20} style={{ background: "#0b0f19" }}>+20 XP</option>
                <option value={25} style={{ background: "#0b0f19" }}>+25 XP</option>
                <option value={35} style={{ background: "#0b0f19" }}>+35 XP</option>
                <option value={50} style={{ background: "#0b0f19" }}>+50 XP</option>
              </select>
            </div>
          </div>

          {/* Sub-tasks */}
          <div>
            <label style={styles.label}>Sub-Tasks (Enter each sub-task on a new line)</label>
            <textarea
              rows={3}
              placeholder={"Phase 1: Warmup & stretch\nPhase 2: Core exercises\nPhase 3: Cool-down"}
              value={subtasksText}
              onChange={(e) => setSubtasksText(e.target.value)}
              style={styles.textarea}
            />
          </div>

          {/* Notes */}
          <div>
            <label style={styles.label}>Notes or Equipment Needed</label>
            <input
              type="text"
              placeholder="e.g. Foam roller, headphones, cold water bottle"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              style={styles.input}
            />
          </div>

          {/* Submit */}
          <div style={styles.footerRow}>
            <button type="button" style={styles.cancelBtn} onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              style={{
                ...styles.submitBtn,
                background: `linear-gradient(135deg, ${currentSphere.color} 0%, rgba(15, 23, 42, 0.9) 100%)`,
              }}
            >
              Enshrine Quest
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const styles = {
  backdrop: {
    position: "fixed",
    inset: 0,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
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
    maxWidth: "580px",
    maxHeight: "90vh",
    overflowY: "auto",
    padding: "24px",
    boxShadow: "0 25px 60px -15px rgba(0, 0, 0, 0.8)",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
    paddingBottom: "16px",
    marginBottom: "18px",
  },
  titleWrap: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  iconBadge: {
    width: "38px",
    height: "38px",
    borderRadius: "10px",
    border: "1px solid transparent",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    margin: 0,
    fontSize: "1.2rem",
    fontWeight: 700,
    color: "#ffffff",
  },
  subtitle: {
    margin: 0,
    fontSize: "0.8rem",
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
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  label: {
    display: "block",
    fontSize: "0.78rem",
    fontWeight: 600,
    color: "#cbd5e1",
    marginBottom: "6px",
  },
  sphereGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))",
    gap: "6px",
  },
  sphereBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "6px 10px",
    borderRadius: "8px",
    background: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    color: "#94a3b8",
    fontSize: "0.75rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  sphereDot: {
    width: "7px",
    height: "7px",
    borderRadius: "50%",
  },
  input: {
    width: "100%",
    background: "#090d16",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    borderRadius: "10px",
    color: "#ffffff",
    padding: "10px 14px",
    fontSize: "0.88rem",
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
  threeColRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    gap: "10px",
  },
  select: {
    width: "100%",
    background: "#090d16",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    borderRadius: "10px",
    color: "#ffffff",
    padding: "10px 12px",
    fontSize: "0.85rem",
    outline: "none",
  },
  proofRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px 14px",
    background: "rgba(255, 255, 255, 0.03)",
    borderRadius: "10px",
    border: "1px solid rgba(255, 255, 255, 0.06)",
  },
  checkboxLabel: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "0.8rem",
    color: "#e2e8f0",
    cursor: "pointer",
  },
  checkbox: {
    accentColor: "#00f0ff",
    cursor: "pointer",
  },
  xpPill: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    fontSize: "0.75rem",
    fontWeight: 700,
    color: "#00f0ff",
  },
  footerRow: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "8px",
    borderTop: "1px solid rgba(255, 255, 255, 0.06)",
    paddingTop: "14px",
  },
  cancelBtn: {
    background: "transparent",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    color: "#94a3b8",
    padding: "8px 16px",
    borderRadius: "10px",
    fontSize: "0.85rem",
    fontWeight: 600,
    cursor: "pointer",
  },
  submitBtn: {
    border: "1px solid rgba(255, 255, 255, 0.2)",
    color: "#ffffff",
    padding: "8px 20px",
    borderRadius: "10px",
    fontSize: "0.85rem",
    fontWeight: 700,
    cursor: "pointer",
    boxShadow: "0 4px 15px rgba(0, 0, 0, 0.4)",
  },
};
