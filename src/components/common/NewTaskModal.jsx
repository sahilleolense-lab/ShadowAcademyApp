import React, { useState, useEffect } from "react";
import { useApp } from "../../context/AppContext";
import { SPHERES, SPHERE_LIST } from "../../data/sphereConfig";
import { sound } from "../../utils/audio";
import {
  X,
  Sparkles,
  Clock,
  ShieldCheck,
  AlertCircle,
  Activity,
  Coins,
  Check,
  Zap,
  Flame,
  Award,
} from "lucide-react";

// Assignee profiles available for quest assignment
const ASSIGNEES = [
  { id: "charlee", name: "Charlie", avatar: "🛡️", role: "Solar Sentinel", color: "#10b981" },
  { id: "evelyn", name: "Evie", avatar: "⚡", role: "Starlight Seeker", color: "#3b82f6" },
  { id: "sahil", name: "Sahil", avatar: "👑", role: "Shadow Sovereign", color: "#a855f7" },
  { id: "gloria", name: "Gloria", avatar: "🌸", role: "Alchemical Luminary", color: "#ec4899" },
  { id: "all", name: "Whole Family", avatar: "👨‍👩‍👧‍👦", role: "All Members", color: "#00f0ff" },
];

// Quest type options
const QUEST_TYPES = [
  { id: "Daily", label: "Daily Quest", icon: "⚡", desc: "Daily discipline / habit" },
  { id: "Routine", label: "Routine / Habit", icon: "🔄", desc: "Recurring protocol" },
  { id: "One-Time", label: "One-Time Mission", icon: "🎯", desc: "Specific objective" },
  { id: "Weekly", label: "Weekly Challenge", icon: "🏆", desc: "Multi-day goal" },
];

// Quick suggestion presets based on destination sphere and assignee
const SUGGESTIONS = {
  physical: {
    charlee: [
      { title: "HIIT Drills & 50 Kettlebell Swings", desc: "4 rounds with 2-min recovery between sets.", xp: 45, duration: "30 min" },
      { title: "Morning 15-Min Mobility Flow", desc: "Hip openers, hamstrings, and thoracic spine rotation.", xp: 25, duration: "15 min" },
      { title: "Daily 3L Hydration Goal", desc: "Drink 4 glasses before noon, 4 before dinner.", xp: 20, duration: "All day" },
    ],
    evelyn: [
      { title: "30-Min Pilates & Core Alignment", desc: "Focus on posture, pelvic stability, and breathing.", xp: 35, duration: "30 min" },
      { title: "Hydration Challenge: 3.2L Spring Water", desc: "Log 8 glasses tracked in Physical Hub.", xp: 25, duration: "All day" },
      { title: "Post-Study Evening Neck & Spine Stretch", desc: "Relieve postural fatigue from deep reading.", xp: 20, duration: "15 min" },
    ],
    default: [
      { title: "Zone 2 Cardiovascular 5km Run", desc: "Maintain nasal breathing and target heart rate.", xp: 40, duration: "45 min" },
      { title: "100 Pushups Calisthenic Volume", desc: "Split into 4 sets of 25 clean reps.", xp: 35, duration: "20 min" },
      { title: "Daily Hydration Matrix (8 Glasses)", desc: "Maintain cellular hydration throughout the day.", xp: 25, duration: "All day" },
    ],
  },
  finance: {
    charlee: [
      { title: "Scan & Log Snack Receipt", desc: "Use AI scanner to capture store receipt in expense feed.", xp: 25, duration: "5 min" },
      { title: "Save $5 to Personal Vault", desc: "Move $5 from spending to long-term savings.", xp: 30, duration: "5 min" },
      { title: "Review Weekly Spending Summary", desc: "Check debit card transactions and verify charges.", xp: 25, duration: "10 min" },
    ],
    evelyn: [
      { title: "Log Weekly Allowance & Track Savings", desc: "Record allowance deposit and allocate 20% to savings.", xp: 35, duration: "10 min" },
      { title: "Scan School Books & Supplies Receipt", desc: "Capture receipt with AI camera to tag educational spend.", xp: 30, duration: "5 min" },
      { title: "Calculate Monthly Book & Gear Budget", desc: "Plan remaining balance for upcoming academic cycle.", xp: 30, duration: "15 min" },
    ],
    default: [
      { title: "Daily Cashflow & Ledger Audit", desc: "Audit debit cards, transfers, and verify pending charges.", xp: 35, duration: "15 min" },
      { title: "Reconcile Bank Checking & Self-Transfers", desc: "Tag inter-account transfers to avoid double-counting spend.", xp: 40, duration: "20 min" },
      { title: "Weekly Grocery & Receipt AI Import", desc: "Scan grocery invoices to populate pantry and food budget.", xp: 35, duration: "15 min" },
    ],
  },
};

export default function NewTaskModal({ isOpen, onClose, defaultSphereId = "physical", defaultAssignee = "charlee" }) {
  const { addTask, canManageTasks, currentUser, activeUserId } = useApp();

  const [assigneeId, setAssigneeId] = useState(defaultAssignee);
  const [sphereId, setSphereId] = useState(defaultSphereId);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [frequency, setFrequency] = useState("Daily");
  const [xp, setXp] = useState(25);
  const [customXp, setCustomXp] = useState("");
  const [duration, setDuration] = useState("20 min");
  const [priority, setPriority] = useState("medium");
  const [requiresProof, setRequiresProof] = useState(false);
  const [subtasksText, setSubtasksText] = useState("");
  const [notes, setNotes] = useState("");

  // Sync props when modal opens
  useEffect(() => {
    if (isOpen) {
      setSphereId(defaultSphereId || "physical");
      setAssigneeId(defaultAssignee || "charlee");
    }
  }, [isOpen, defaultSphereId, defaultAssignee]);

  // Only Sahil and Gloria (and super admin) have authority
  if (!isOpen || !canManageTasks) return null;

  const currentSphere = SPHERES[sphereId] || SPHERES.physical;
  const currentAssignee = ASSIGNEES.find((a) => a.id === assigneeId) || ASSIGNEES[0];

  const handleSelectSuggestion = (sug) => {
    setTitle(sug.title);
    setDescription(sug.desc);
    setXp(sug.xp);
    setDuration(sug.duration || "20 min");
    sound.playClick();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const finalXp = customXp ? parseInt(customXp, 10) || 25 : parseInt(xp, 10) || 25;

    const parsedSubtasks = subtasksText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s, idx) => ({ id: `sub-${Date.now()}-${idx}`, title: s, completed: false }));

    addTask({
      userId: assigneeId,
      assignedBy: activeUserId,
      sphereId,
      title: title.trim(),
      description: description.trim(),
      frequency,
      xp: finalXp,
      duration,
      priority,
      requiresProof,
      notes: notes.trim(),
      subtasks: parsedSubtasks,
    });

    // Reset and close
    setTitle("");
    setDescription("");
    setSubtasksText("");
    setNotes("");
    setCustomXp("");
    onClose();
  };

  // Quick suggestions for current destination & assignee
  const suggestionsList =
    SUGGESTIONS[sphereId]?.[assigneeId] ||
    SUGGESTIONS[sphereId]?.default ||
    [];

  return (
    <div style={styles.backdrop} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Top Header */}
        <div style={styles.header}>
          <div style={styles.titleWrap}>
            <div
              style={{
                ...styles.iconBadge,
                backgroundColor: `${currentSphere.color}20`,
                borderColor: `${currentSphere.color}50`,
                boxShadow: `0 0 16px ${currentSphere.glowColor}`,
              }}
            >
              <Sparkles size={20} color={currentSphere.color} />
            </div>
            <div>
              <div style={styles.headerTopLine}>
                <h2 style={styles.title}>Assign Family Quest</h2>
                <span style={styles.authBadge}>
                  AUTHORITY: {currentUser.avatar} {currentUser.name}
                </span>
              </div>
              <p style={styles.subtitle}>
                Create an intentional task and assign it to family members with custom points and sphere routing.
              </p>
            </div>
          </div>
          <button style={styles.closeBtn} onClick={onClose} title="Close Modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {/* STEP 1: Assignee Selector ("assign it to Charlie, Evie, or anybody they want to") */}
          <div style={styles.fieldSection}>
            <label style={styles.sectionLabel}>
              <span style={styles.stepNum}>1</span>
              <span>Assign Quest To</span>
              <span style={styles.selectedLabel}>Target: {currentAssignee.avatar} {currentAssignee.name}</span>
            </label>
            <div style={styles.assigneeGrid}>
              {ASSIGNEES.map((assignee) => {
                const isSelected = assignee.id === assigneeId;
                return (
                  <button
                    key={assignee.id}
                    type="button"
                    style={{
                      ...styles.assigneeBtn,
                      ...(isSelected
                        ? {
                            borderColor: assignee.color,
                            backgroundColor: `${assignee.color}22`,
                            boxShadow: `0 0 16px ${assignee.color}35`,
                          }
                        : {}),
                    }}
                    onClick={() => {
                      setAssigneeId(assignee.id);
                      sound.playClick();
                    }}
                  >
                    <span style={styles.assigneeAvatar}>{assignee.avatar}</span>
                    <div style={styles.assigneeInfo}>
                      <span
                        style={{
                          ...styles.assigneeName,
                          color: isSelected ? "#ffffff" : "#e2e8f0",
                          fontWeight: isSelected ? 800 : 600,
                        }}
                      >
                        {assignee.name}
                      </span>
                      <span style={styles.assigneeRole}>{assignee.role}</span>
                    </div>
                    {isSelected && (
                      <span style={{ ...styles.checkDot, backgroundColor: assignee.color }}>
                        <Check size={11} color="#ffffff" strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 2: Destination Sphere ("decide where it goes, whether it goes in finance or health") */}
          <div style={styles.fieldSection}>
            <label style={styles.sectionLabel}>
              <span style={styles.stepNum}>2</span>
              <span>Destination Energy Sphere</span>
              <span style={styles.selectedLabel}>Routing to: {currentSphere.name}</span>
            </label>

            {/* Health & Finance Hero Prominent Cards */}
            <div style={styles.destinationHeroRow}>
              {/* Health / Physical Card */}
              <button
                type="button"
                style={{
                  ...styles.heroSphereBtn,
                  ...(sphereId === "physical"
                    ? {
                        borderColor: "#ef4444",
                        background: "linear-gradient(135deg, rgba(239, 68, 68, 0.25) 0%, rgba(15, 23, 42, 0.8) 100%)",
                        boxShadow: "0 0 20px rgba(239, 68, 68, 0.4)",
                      }
                    : {}),
                }}
                onClick={() => {
                  setSphereId("physical");
                  sound.playClick();
                }}
              >
                <div style={styles.heroSphereIconWrap}>
                  <Activity size={22} color="#ef4444" />
                </div>
                <div style={styles.heroSphereTextWrap}>
                  <div style={styles.heroSphereTitleRow}>
                    <span style={styles.heroSphereTitle}>Health (Physical)</span>
                    {sphereId === "physical" && <span style={styles.activeTagRed}>ACTIVE</span>}
                  </div>
                  <span style={styles.heroSphereDesc}>
                    Vitality, workouts, hydration balance, mobility, sleep recovery
                  </span>
                </div>
              </button>

              {/* Finance Card */}
              <button
                type="button"
                style={{
                  ...styles.heroSphereBtn,
                  ...(sphereId === "finance"
                    ? {
                        borderColor: "#10b981",
                        background: "linear-gradient(135deg, rgba(16, 185, 129, 0.25) 0%, rgba(15, 23, 42, 0.8) 100%)",
                        boxShadow: "0 0 20px rgba(16, 185, 129, 0.4)",
                      }
                    : {}),
                }}
                onClick={() => {
                  setSphereId("finance");
                  sound.playClick();
                }}
              >
                <div style={styles.heroSphereIconWrap}>
                  <Coins size={22} color="#10b981" />
                </div>
                <div style={styles.heroSphereTextWrap}>
                  <div style={styles.heroSphereTitleRow}>
                    <span style={styles.heroSphereTitle}>Financial Energy</span>
                    {sphereId === "finance" && <span style={styles.activeTagGreen}>ACTIVE</span>}
                  </div>
                  <span style={styles.heroSphereDesc}>
                    Receipt scanning, debit audit, allowance savings, cashflow stewardship
                  </span>
                </div>
              </button>
            </div>

            {/* Other Spheres Secondary Row */}
            <div style={styles.otherSpheresRow}>
              <span style={styles.otherSpheresLabel}>Or assign to another sphere:</span>
              <div style={styles.otherSpheresPills}>
                {SPHERE_LIST.filter((s) => s.id !== "physical" && s.id !== "finance").map((s) => {
                  const isSelected = s.id === sphereId;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      style={{
                        ...styles.subSpherePill,
                        ...(isSelected
                          ? {
                              borderColor: s.color,
                              backgroundColor: `${s.color}22`,
                              color: "#ffffff",
                              boxShadow: `0 0 10px ${s.color}40`,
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
          </div>

          {/* Quick Suggestions based on current Assignee + Sphere */}
          {suggestionsList.length > 0 && (
            <div style={styles.suggestionsBox}>
              <span style={styles.suggestionsLabel}>
                <Sparkles size={12} color="#00f0ff" />
                <span>Quick Presets for {currentAssignee.name} ({currentSphere.shortName}):</span>
              </span>
              <div style={styles.suggestionChips}>
                {suggestionsList.map((sug, i) => (
                  <button
                    key={i}
                    type="button"
                    style={styles.suggestionChip}
                    onClick={() => handleSelectSuggestion(sug)}
                    title={sug.desc}
                  >
                    <span>{sug.title}</span>
                    <span style={styles.sugXp}>+{sug.xp} XP</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 3: Quest Title & Description ("add the quest") */}
          <div style={styles.fieldSection}>
            <label style={styles.sectionLabel}>
              <span style={styles.stepNum}>3</span>
              <span>Quest Title & Description</span>
            </label>
            <input
              type="text"
              required
              placeholder={
                sphereId === "physical"
                  ? "e.g. 15-Minute Morning Mobility Flow or 50 Kettlebell Swings"
                  : sphereId === "finance"
                  ? "e.g. Scan & Log Snack Receipt or Review Weekly Card Charges"
                  : "e.g. Deep Reading Sprint or Sanctuary Room Reset"
              }
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={styles.input}
            />

            <textarea
              rows={2}
              placeholder="Describe standard of mastery, target repetitions, or completion criteria..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={styles.textarea}
            />
          </div>

          {/* STEP 4: Quest Type ("the type") & Points ("the points") */}
          <div style={styles.twoColSection}>
            {/* Quest Type */}
            <div style={styles.colSection}>
              <label style={styles.sectionLabel}>
                <span style={styles.stepNum}>4</span>
                <span>Quest Type</span>
              </label>
              <div style={styles.typeGrid}>
                {QUEST_TYPES.map((qt) => {
                  const isSelected = frequency === qt.id;
                  return (
                    <button
                      key={qt.id}
                      type="button"
                      style={{
                        ...styles.typeBtn,
                        ...(isSelected
                          ? {
                              borderColor: "#00f0ff",
                              backgroundColor: "rgba(0, 240, 255, 0.12)",
                              boxShadow: "0 0 12px rgba(0, 240, 255, 0.25)",
                            }
                          : {}),
                      }}
                      onClick={() => {
                        setFrequency(qt.id);
                        sound.playClick();
                      }}
                    >
                      <span style={styles.typeIcon}>{qt.icon}</span>
                      <div style={styles.typeTextWrap}>
                        <span
                          style={{
                            ...styles.typeTitle,
                            color: isSelected ? "#00f0ff" : "#e2e8f0",
                          }}
                        >
                          {qt.label}
                        </span>
                        <span style={styles.typeDesc}>{qt.desc}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Points / XP Reward */}
            <div style={styles.colSection}>
              <label style={styles.sectionLabel}>
                <span style={styles.stepNum}>5</span>
                <span>Points / XP Award</span>
              </label>
              <div style={styles.xpChipsRow}>
                {[15, 25, 40, 50, 100].map((val) => {
                  const isSelected = xp === val && !customXp;
                  return (
                    <button
                      key={val}
                      type="button"
                      style={{
                        ...styles.xpChipBtn,
                        ...(isSelected
                          ? {
                              borderColor: "#f59e0b",
                              backgroundColor: "rgba(245, 158, 11, 0.2)",
                              color: "#f59e0b",
                              boxShadow: "0 0 12px rgba(245, 158, 11, 0.3)",
                            }
                          : {}),
                      }}
                      onClick={() => {
                        setXp(val);
                        setCustomXp("");
                        sound.playClick();
                      }}
                    >
                      +{val} XP
                    </button>
                  );
                })}
              </div>

              {/* Custom XP Input */}
              <div style={styles.customXpRow}>
                <span style={styles.customXpLabel}>Or custom points:</span>
                <input
                  type="number"
                  min="5"
                  max="500"
                  placeholder="e.g. 75"
                  value={customXp}
                  onChange={(e) => {
                    setCustomXp(e.target.value);
                  }}
                  style={styles.customXpInput}
                />
                <span style={styles.xpUnit}>XP</span>
              </div>

              {/* Duration and Priority */}
              <div style={styles.durationPriorityRow}>
                <div style={{ flex: 1 }}>
                  <label style={styles.miniLabel}>Duration</label>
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
                    <option value="All day">All day</option>
                  </select>
                </div>

                <div style={{ flex: 1 }}>
                  <label style={styles.miniLabel}>Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    style={styles.select}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High (Urgent)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Verification & Subtasks */}
          <div style={styles.proofAndSubtasksRow}>
            <label style={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={requiresProof}
                onChange={(e) => setRequiresProof(e.target.checked)}
                style={styles.checkbox}
              />
              <div style={styles.checkboxTextWrap}>
                <span style={styles.checkboxTitle}>Require AI Photo Proof / Camera Verification</span>
                <span style={styles.checkboxDesc}>Assignee must take or upload a photo to verify completion</span>
              </div>
            </label>
          </div>

          {/* Sub-Tasks Checklist */}
          <div style={styles.fieldSection}>
            <label style={styles.miniLabel}>Sub-Tasks (Optional: enter each milestone on a new line)</label>
            <textarea
              rows={2}
              placeholder={"Phase 1: 25 Rep Warmup\nPhase 2: Main Circuit\nPhase 3: Stretch & Log"}
              value={subtasksText}
              onChange={(e) => setSubtasksText(e.target.value)}
              style={styles.textarea}
            />
          </div>

          {/* Footer Submit Buttons */}
          <div style={styles.footerRow}>
            <button type="button" style={styles.cancelBtn} onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              style={{
                ...styles.submitBtn,
                background: `linear-gradient(135deg, ${currentSphere.color} 0%, rgba(15, 23, 42, 0.95) 100%)`,
                borderColor: currentSphere.color,
                boxShadow: `0 4px 20px ${currentSphere.glowColor}`,
              }}
            >
              <Sparkles size={16} />
              <span>Enshrine Quest for {currentAssignee.avatar} {currentAssignee.name}</span>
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
    backgroundColor: "rgba(3, 7, 18, 0.85)",
    backdropFilter: "blur(14px)",
    WebkitBackdropFilter: "blur(14px)",
    zIndex: 9999,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "16px",
    overflowY: "auto",
  },
  modal: {
    backgroundColor: "rgba(11, 15, 25, 0.98)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    borderRadius: "20px",
    width: "100%",
    maxWidth: "760px",
    boxShadow: "0 25px 60px -15px rgba(0, 0, 0, 0.85), 0 0 40px rgba(0, 240, 255, 0.15)",
    overflow: "hidden",
    maxHeight: "92vh",
    display: "flex",
    flexDirection: "column",
  },
  header: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    padding: "20px 24px 16px 24px",
    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
    backgroundColor: "rgba(15, 23, 42, 0.5)",
  },
  titleWrap: {
    display: "flex",
    alignItems: "flex-start",
    gap: "14px",
  },
  iconBadge: {
    width: "42px",
    height: "42px",
    borderRadius: "12px",
    border: "1px solid",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  headerTopLine: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
  },
  title: {
    fontSize: "1.2rem",
    fontWeight: 800,
    color: "#ffffff",
    letterSpacing: "-0.01em",
    margin: 0,
  },
  authBadge: {
    fontSize: "0.68rem",
    fontWeight: 800,
    letterSpacing: "0.06em",
    color: "#a855f7",
    backgroundColor: "rgba(168, 85, 247, 0.15)",
    border: "1px solid rgba(168, 85, 247, 0.35)",
    padding: "2px 8px",
    borderRadius: "10px",
  },
  subtitle: {
    fontSize: "0.82rem",
    color: "#94a3b8",
    margin: "4px 0 0 0",
    lineHeight: "1.4",
  },
  closeBtn: {
    background: "rgba(255, 255, 255, 0.06)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    color: "#94a3b8",
    borderRadius: "10px",
    width: "34px",
    height: "34px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    transition: "all 0.2s",
  },
  form: {
    padding: "20px 24px",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "18px",
  },
  fieldSection: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  sectionLabel: {
    fontSize: "0.82rem",
    fontWeight: 700,
    color: "#cbd5e1",
    letterSpacing: "0.02em",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  stepNum: {
    width: "18px",
    height: "18px",
    borderRadius: "50%",
    backgroundColor: "#00f0ff",
    color: "#030712",
    fontSize: "0.68rem",
    fontWeight: 900,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
  },
  selectedLabel: {
    marginLeft: "auto",
    fontSize: "0.74rem",
    fontWeight: 600,
    color: "#94a3b8",
  },
  assigneeGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
    gap: "8px",
  },
  assigneeBtn: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "10px 12px",
    borderRadius: "12px",
    backgroundColor: "rgba(255, 255, 255, 0.03)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    cursor: "pointer",
    textAlign: "left",
    transition: "all 0.2s",
  },
  assigneeAvatar: {
    fontSize: "1.4rem",
    lineHeight: 1,
  },
  assigneeInfo: {
    display: "flex",
    flexDirection: "column",
    minWidth: 0,
  },
  assigneeName: {
    fontSize: "0.85rem",
    lineHeight: "1.2",
  },
  assigneeRole: {
    fontSize: "0.66rem",
    color: "#64748b",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  checkDot: {
    position: "absolute",
    top: "6px",
    right: "6px",
    width: "16px",
    height: "16px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  destinationHeroRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "10px",
  },
  heroSphereBtn: {
    display: "flex",
    alignItems: "flex-start",
    gap: "12px",
    padding: "12px 14px",
    borderRadius: "14px",
    backgroundColor: "rgba(255, 255, 255, 0.03)",
    border: "1.5px solid rgba(255, 255, 255, 0.1)",
    cursor: "pointer",
    textAlign: "left",
    transition: "all 0.2s",
  },
  heroSphereIconWrap: {
    marginTop: "2px",
    flexShrink: 0,
  },
  heroSphereTextWrap: {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
  },
  heroSphereTitleRow: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  heroSphereTitle: {
    fontSize: "0.92rem",
    fontWeight: 800,
    color: "#ffffff",
  },
  heroSphereDesc: {
    fontSize: "0.72rem",
    color: "#94a3b8",
    lineHeight: "1.3",
  },
  activeTagRed: {
    fontSize: "0.6rem",
    fontWeight: 800,
    color: "#ef4444",
    backgroundColor: "rgba(239, 68, 68, 0.2)",
    border: "1px solid rgba(239, 68, 68, 0.4)",
    padding: "1px 5px",
    borderRadius: "6px",
  },
  activeTagGreen: {
    fontSize: "0.6rem",
    fontWeight: 800,
    color: "#10b981",
    backgroundColor: "rgba(16, 185, 129, 0.2)",
    border: "1px solid rgba(16, 185, 129, 0.4)",
    padding: "1px 5px",
    borderRadius: "6px",
  },
  otherSpheresRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
    paddingTop: "4px",
  },
  otherSpheresLabel: {
    fontSize: "0.72rem",
    color: "#64748b",
  },
  otherSpheresPills: {
    display: "flex",
    gap: "6px",
    flexWrap: "wrap",
  },
  subSpherePill: {
    display: "inline-flex",
    alignItems: "center",
    gap: "5px",
    padding: "4px 10px",
    borderRadius: "10px",
    backgroundColor: "rgba(255, 255, 255, 0.03)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    color: "#94a3b8",
    fontSize: "0.72rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.2s",
  },
  sphereDot: {
    width: "7px",
    height: "7px",
    borderRadius: "50%",
  },
  suggestionsBox: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    backgroundColor: "rgba(0, 240, 255, 0.04)",
    border: "1px solid rgba(0, 240, 255, 0.15)",
    borderRadius: "12px",
    padding: "10px 12px",
  },
  suggestionsLabel: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "0.74rem",
    fontWeight: 700,
    color: "#00f0ff",
  },
  suggestionChips: {
    display: "flex",
    gap: "6px",
    flexWrap: "wrap",
  },
  suggestionChip: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "5px 10px",
    borderRadius: "8px",
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    color: "#e2e8f0",
    fontSize: "0.75rem",
    cursor: "pointer",
    transition: "all 0.2s",
  },
  sugXp: {
    fontSize: "0.68rem",
    fontWeight: 700,
    color: "#f59e0b",
  },
  input: {
    padding: "11px 14px",
    borderRadius: "10px",
    backgroundColor: "rgba(15, 23, 42, 0.8)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    color: "#ffffff",
    fontSize: "0.92rem",
    outline: "none",
    boxSizing: "border-box",
    width: "100%",
  },
  textarea: {
    padding: "10px 14px",
    borderRadius: "10px",
    backgroundColor: "rgba(15, 23, 42, 0.8)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    color: "#ffffff",
    fontSize: "0.85rem",
    outline: "none",
    boxSizing: "border-box",
    width: "100%",
    resize: "vertical",
  },
  twoColSection: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "14px",
  },
  colSection: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  typeGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "6px",
  },
  typeBtn: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "8px 10px",
    borderRadius: "10px",
    backgroundColor: "rgba(255, 255, 255, 0.03)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    cursor: "pointer",
    textAlign: "left",
    transition: "all 0.2s",
  },
  typeIcon: {
    fontSize: "1.1rem",
    flexShrink: 0,
  },
  typeTextWrap: {
    display: "flex",
    flexDirection: "column",
    minWidth: 0,
  },
  typeTitle: {
    fontSize: "0.78rem",
    fontWeight: 700,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  typeDesc: {
    fontSize: "0.64rem",
    color: "#64748b",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  xpChipsRow: {
    display: "flex",
    gap: "6px",
    flexWrap: "wrap",
  },
  xpChipBtn: {
    padding: "6px 12px",
    borderRadius: "8px",
    backgroundColor: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    color: "#cbd5e1",
    fontSize: "0.78rem",
    fontWeight: 700,
    cursor: "pointer",
    transition: "all 0.2s",
  },
  customXpRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginTop: "2px",
  },
  customXpLabel: {
    fontSize: "0.74rem",
    color: "#94a3b8",
  },
  customXpInput: {
    width: "70px",
    padding: "5px 8px",
    borderRadius: "6px",
    backgroundColor: "rgba(15, 23, 42, 0.8)",
    border: "1px solid rgba(255, 255, 255, 0.15)",
    color: "#f59e0b",
    fontSize: "0.82rem",
    fontWeight: 700,
    textAlign: "center",
    outline: "none",
  },
  xpUnit: {
    fontSize: "0.74rem",
    fontWeight: 700,
    color: "#f59e0b",
  },
  durationPriorityRow: {
    display: "flex",
    gap: "10px",
    marginTop: "4px",
  },
  miniLabel: {
    fontSize: "0.72rem",
    fontWeight: 600,
    color: "#94a3b8",
    marginBottom: "4px",
    display: "block",
  },
  select: {
    padding: "7px 10px",
    borderRadius: "8px",
    backgroundColor: "rgba(15, 23, 42, 0.8)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    color: "#ffffff",
    fontSize: "0.8rem",
    outline: "none",
    width: "100%",
  },
  proofAndSubtasksRow: {
    backgroundColor: "rgba(255, 255, 255, 0.02)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "12px",
    padding: "10px 14px",
  },
  checkboxLabel: {
    display: "flex",
    alignItems: "flex-start",
    gap: "10px",
    cursor: "pointer",
  },
  checkbox: {
    marginTop: "3px",
    accentColor: "#00f0ff",
    cursor: "pointer",
  },
  checkboxTextWrap: {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
  },
  checkboxTitle: {
    fontSize: "0.82rem",
    fontWeight: 700,
    color: "#e2e8f0",
  },
  checkboxDesc: {
    fontSize: "0.72rem",
    color: "#64748b",
  },
  footerRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: "12px",
    paddingTop: "10px",
    borderTop: "1px solid rgba(255, 255, 255, 0.08)",
  },
  cancelBtn: {
    padding: "10px 18px",
    borderRadius: "10px",
    backgroundColor: "rgba(255, 255, 255, 0.06)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    color: "#cbd5e1",
    fontSize: "0.85rem",
    fontWeight: 600,
    cursor: "pointer",
  },
  submitBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    padding: "10px 22px",
    borderRadius: "10px",
    border: "1px solid",
    color: "#ffffff",
    fontSize: "0.88rem",
    fontWeight: 800,
    cursor: "pointer",
    transition: "all 0.2s",
  },
};
