import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { sound } from "../../utils/audio";
import { X, AlertCircle, CheckCircle2, ShieldAlert } from "lucide-react";

export default function ActionRequiredModal({ isOpen, onClose, request }) {
  const { requireActionGroceryRequest } = useApp();
  const [taskRequirement, setTaskRequirement] = useState(
    "Complete 2 daily quests to unlock eligible preference points!"
  );

  if (!isOpen || !request) return null;

  const presets = [
    "Complete 2 Physical endurance or workout quests first!",
    "Finish today's Academic study sessions & literature reading!",
    "Tidy and organize your environmental room sanctuary!",
    "Complete all pending sub-tasks for today to earn eligible points!",
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (taskRequirement.trim()) {
      requireActionGroceryRequest(request.id, taskRequirement);
      onClose();
    }
  };

  return (
    <div style={styles.backdrop} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerTitleWrap}>
            <div style={styles.orb}>
              <AlertCircle size={20} color="#f59e0b" />
            </div>
            <div>
              <h2 style={styles.title}>Require Task Action</h2>
              <span style={styles.subtitle}>
                Authorizer Instruction for {request.requesterId} • Earn Eligible Points
              </span>
            </div>
          </div>
          <button style={styles.closeBtn} onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Item context */}
        <div style={styles.itemBox}>
          <span style={styles.itemLabel}>Requested Item:</span>
          <span style={styles.itemTitle}>{request.title}</span>
          <div style={styles.itemMeta}>
            <span>Cost: ${request.estimatedCost}</span>
            <span>•</span>
            <span>Points Required: {request.pointCost} Pts</span>
          </div>
        </div>

        {/* Presets */}
        <div style={styles.presetsLabel}>Common Task Presets:</div>
        <div style={styles.presetsCol}>
          {presets.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              style={{
                ...styles.presetBtn,
                ...(taskRequirement === preset ? styles.presetBtnActive : {}),
              }}
              onClick={() => {
                sound.playClick();
                setTaskRequirement(preset);
              }}
            >
              <CheckCircle2 size={13} color={taskRequirement === preset ? "#f59e0b" : "#64748b"} />
              <span>{preset}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Custom Requirement / Directive</label>
            <textarea
              rows={3}
              value={taskRequirement}
              onChange={(e) => setTaskRequirement(e.target.value)}
              style={styles.textarea}
              placeholder="Specify the quests or subtasks the requester must complete..."
              required
            />
          </div>

          <div style={styles.footer}>
            <button type="button" style={styles.cancelBtn} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" style={styles.submitBtn}>
              <ShieldAlert size={15} />
              <span>Issue Directive</span>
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
    backgroundColor: "rgba(3, 7, 18, 0.8)",
    backdropFilter: "blur(8px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
    padding: "20px",
  },
  modal: {
    width: "100%",
    maxWidth: "480px",
    background: "rgba(15, 23, 42, 0.95)",
    border: "1px solid rgba(245, 158, 11, 0.3)",
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.8), 0 0 30px rgba(245, 158, 11, 0.15)",
    borderRadius: "24px",
    padding: "24px",
    color: "#ffffff",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
  },
  headerTitleWrap: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  orb: {
    width: "40px",
    height: "40px",
    borderRadius: "12px",
    background: "rgba(245, 158, 11, 0.15)",
    border: "1px solid rgba(245, 158, 11, 0.3)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    margin: 0,
    fontSize: "17px",
    fontWeight: "700",
  },
  subtitle: {
    fontSize: "11px",
    color: "#94a3b8",
  },
  closeBtn: {
    background: "transparent",
    border: "none",
    color: "#94a3b8",
    cursor: "pointer",
    padding: "4px",
  },
  itemBox: {
    background: "rgba(3, 7, 18, 0.5)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "12px",
    padding: "12px 14px",
    marginBottom: "16px",
    display: "flex",
    flexDirection: "column",
    gap: "3px",
  },
  itemLabel: {
    fontSize: "10px",
    color: "#94a3b8",
    textTransform: "uppercase",
  },
  itemTitle: {
    fontSize: "14px",
    fontWeight: "700",
    color: "#ffffff",
  },
  itemMeta: {
    display: "flex",
    gap: "8px",
    fontSize: "11px",
    color: "#cbd5e1",
  },
  presetsLabel: {
    fontSize: "11px",
    fontWeight: "600",
    color: "#94a3b8",
    marginBottom: "8px",
  },
  presetsCol: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    marginBottom: "16px",
  },
  presetBtn: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "8px 12px",
    borderRadius: "10px",
    background: "rgba(255, 255, 255, 0.03)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    color: "#cbd5e1",
    fontSize: "12px",
    textAlign: "left",
    cursor: "pointer",
    transition: "all 0.15s ease",
  },
  presetBtnActive: {
    background: "rgba(245, 158, 11, 0.12)",
    borderColor: "rgba(245, 158, 11, 0.4)",
    color: "#fef08a",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  inputGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  label: {
    fontSize: "12px",
    fontWeight: "600",
    color: "#cbd5e1",
  },
  textarea: {
    background: "rgba(3, 7, 18, 0.7)",
    border: "1px solid rgba(255, 255, 255, 0.15)",
    borderRadius: "12px",
    padding: "10px 14px",
    color: "#ffffff",
    fontSize: "13px",
    outline: "none",
    resize: "none",
    fontFamily: "inherit",
  },
  footer: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "8px",
  },
  cancelBtn: {
    padding: "9px 14px",
    borderRadius: "12px",
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    color: "#94a3b8",
    fontSize: "12px",
    cursor: "pointer",
  },
  submitBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "9px 16px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
    border: "none",
    color: "#ffffff",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
    boxShadow: "0 0 15px rgba(245, 158, 11, 0.35)",
  },
};
