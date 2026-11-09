import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { sound } from "../../utils/audio";
import { X, Plus, DollarSign, ShieldCheck, TrendingUp } from "lucide-react";

export default function AdjustBudgetModal({ isOpen, onClose }) {
  const { realTimeGroceryBudget, addGroceryBudgetAmount, updateGroceryBudgetLimit } =
    useApp();

  const [mode, setMode] = useState("add"); // "add" or "set"
  const [addAmount, setAddAmount] = useState("100");
  const [newLimit, setNewLimit] = useState(realTimeGroceryBudget.monthlyLimit.toString());

  if (!isOpen) return null;

  const handleQuickAdd = (val) => {
    sound.playClick();
    addGroceryBudgetAmount(val);
    onClose();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (mode === "add") {
      const val = parseFloat(addAmount);
      if (val > 0) {
        addGroceryBudgetAmount(val);
        onClose();
      }
    } else {
      const val = parseFloat(newLimit);
      if (val > 0) {
        updateGroceryBudgetLimit(val);
        onClose();
      }
    }
  };

  return (
    <div style={styles.backdrop} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerTitleWrap}>
            <div style={styles.orb}>
              <DollarSign size={20} color="#10b981" />
            </div>
            <div>
              <h2 style={styles.title}>Adjust Grocery & Food Budget</h2>
              <span style={styles.subtitle}>
                Authorizer: Sahil 👑 & Gloria 🌸 • Real-time Household Allocation
              </span>
            </div>
          </div>
          <button style={styles.closeBtn} onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Current State Info */}
        <div style={styles.currentInfo}>
          <div style={styles.infoCol}>
            <span style={styles.infoLabel}>Current Monthly Limit</span>
            <span style={styles.infoVal}>${realTimeGroceryBudget.monthlyLimit.toFixed(2)}</span>
          </div>
          <div style={styles.infoCol}>
            <span style={styles.infoLabel}>Spent + In Cart</span>
            <span style={{ ...styles.infoVal, color: "#f59e0b" }}>
              ${realTimeGroceryBudget.totalAllocated.toFixed(2)}
            </span>
          </div>
          <div style={styles.infoCol}>
            <span style={styles.infoLabel}>Current Available</span>
            <span style={{ ...styles.infoVal, color: "#10b981" }}>
              ${realTimeGroceryBudget.remaining.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Mode Selector */}
        <div style={styles.tabRow}>
          <button
            type="button"
            style={{
              ...styles.tabBtn,
              ...(mode === "add" ? styles.tabBtnActive : {}),
            }}
            onClick={() => {
              sound.playClick();
              setMode("add");
            }}
          >
            <Plus size={14} />
            <span>Inject Additional Funds</span>
          </button>
          <button
            type="button"
            style={{
              ...styles.tabBtn,
              ...(mode === "set" ? styles.tabBtnActive : {}),
            }}
            onClick={() => {
              sound.playClick();
              setMode("set");
            }}
          >
            <TrendingUp size={14} />
            <span>Set New Monthly Target</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {mode === "add" ? (
            <>
              {/* Quick Presets */}
              <div style={styles.presetsLabel}>Quick Injection Presets:</div>
              <div style={styles.presetButtons}>
                {[50, 100, 200, 350].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    style={styles.presetBtn}
                    onClick={() => handleQuickAdd(amt)}
                  >
                    +${amt}
                  </button>
                ))}
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Custom Amount to Add ($)</label>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  value={addAmount}
                  onChange={(e) => setAddAmount(e.target.value)}
                  style={styles.input}
                  placeholder="e.g. 150"
                  required
                />
              </div>
            </>
          ) : (
            <div style={styles.inputGroup}>
              <label style={styles.label}>New Monthly Budget Limit ($)</label>
              <input
                type="number"
                min="50"
                step="0.01"
                value={newLimit}
                onChange={(e) => setNewLimit(e.target.value)}
                style={styles.input}
                placeholder="e.g. 1100"
                required
              />
              <span style={styles.hint}>
                Updates the baseline ceiling for the entire month across the household.
              </span>
            </div>
          )}

          <div style={styles.footer}>
            <button type="button" style={styles.cancelBtn} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" style={styles.submitBtn}>
              <ShieldCheck size={16} />
              <span>{mode === "add" ? `Inject +$${addAmount || 0}` : "Update Ceiling"}</span>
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
    border: "1px solid rgba(16, 185, 129, 0.3)",
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.8), 0 0 30px rgba(16, 185, 129, 0.15)",
    borderRadius: "24px",
    padding: "24px",
    color: "#ffffff",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "18px",
  },
  headerTitleWrap: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  orb: {
    width: "42px",
    height: "42px",
    borderRadius: "12px",
    background: "rgba(16, 185, 129, 0.15)",
    border: "1px solid rgba(16, 185, 129, 0.3)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    margin: 0,
    fontSize: "18px",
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
  currentInfo: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    gap: "10px",
    background: "rgba(3, 7, 18, 0.5)",
    borderRadius: "14px",
    padding: "12px",
    marginBottom: "16px",
    border: "1px solid rgba(255, 255, 255, 0.05)",
  },
  infoCol: {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
  },
  infoLabel: {
    fontSize: "10px",
    color: "#94a3b8",
    textTransform: "uppercase",
  },
  infoVal: {
    fontSize: "16px",
    fontWeight: "700",
    color: "#ffffff",
  },
  tabRow: {
    display: "flex",
    gap: "8px",
    marginBottom: "16px",
  },
  tabBtn: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "6px",
    padding: "8px 12px",
    borderRadius: "10px",
    background: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    color: "#94a3b8",
    fontSize: "12px",
    fontWeight: "600",
    cursor: "pointer",
  },
  tabBtnActive: {
    background: "rgba(16, 185, 129, 0.15)",
    borderColor: "rgba(16, 185, 129, 0.4)",
    color: "#34d399",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  presetsLabel: {
    fontSize: "11px",
    fontWeight: "600",
    color: "#94a3b8",
  },
  presetButtons: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "8px",
  },
  presetBtn: {
    padding: "8px",
    borderRadius: "10px",
    background: "rgba(16, 185, 129, 0.1)",
    border: "1px solid rgba(16, 185, 129, 0.25)",
    color: "#34d399",
    fontSize: "13px",
    fontWeight: "700",
    cursor: "pointer",
    transition: "all 0.15s ease",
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
  input: {
    background: "rgba(3, 7, 18, 0.7)",
    border: "1px solid rgba(255, 255, 255, 0.15)",
    borderRadius: "12px",
    padding: "10px 14px",
    color: "#ffffff",
    fontSize: "15px",
    outline: "none",
  },
  hint: {
    fontSize: "11px",
    color: "#64748b",
  },
  footer: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "10px",
  },
  cancelBtn: {
    padding: "10px 16px",
    borderRadius: "12px",
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    color: "#94a3b8",
    fontSize: "13px",
    cursor: "pointer",
  },
  submitBtn: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "10px 18px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
    border: "none",
    color: "#ffffff",
    fontSize: "13px",
    fontWeight: "700",
    cursor: "pointer",
    boxShadow: "0 0 15px rgba(16, 185, 129, 0.35)",
  },
};
