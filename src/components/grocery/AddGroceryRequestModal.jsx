import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { sound } from "../../utils/audio";
import {
  X,
  Plus,
  ShoppingBag,
  Zap,
  AlertCircle,
} from "lucide-react";

export default function AddGroceryRequestModal({ isOpen, onClose }) {
  const { addGroceryRequest, currentUser, activeUserId } = useApp();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Groceries");
  const [estimatedCost, setEstimatedCost] = useState("");
  const [pointCost, setPointCost] = useState("0");
  const [priority, setPriority] = useState("medium");
  const [notes, setNotes] = useState("");

  if (!isOpen) return null;

  const userPoints = currentUser?.rewardPoints || 0;
  const numericPointCost = parseInt(pointCost, 10) || 0;
  const hasEnoughPoints = userPoints >= numericPointCost;

  // Preset fast items
  const presets = [
    { title: "Chipotle Double-Chicken Bowl", cat: "Dining Out / Takeout", cost: "19.50", pts: "60" },
    { title: "Boba Milk Tea & Mochi Donuts", cat: "Dining Out / Takeout", cost: "16.00", pts: "45" },
    { title: "Artisanal Cold Brew & Oat Milk", cat: "Snacks & Treats", cost: "14.50", pts: "30" },
    { title: "Greek Yogurt, Berries & Honey", cat: "Groceries", cost: "15.00", pts: "0" },
    { title: "Whey Protein & Creatine Powder", cat: "Household Essentials", cost: "42.00", pts: "0" },
    { title: "Poke Bowl & Seaweed Salad", cat: "Dining Out / Takeout", cost: "24.00", pts: "75" },
  ];

  const handleApplyPreset = (p) => {
    sound.playClick();
    setTitle(p.title);
    setCategory(p.cat);
    setEstimatedCost(p.cost);
    setPointCost(p.pts);
  };

  const handleCategoryChange = (newCat) => {
    setCategory(newCat);
    if (newCat === "Groceries" || newCat === "Household Essentials") {
      setPointCost("0");
    } else if (newCat === "Snacks & Treats") {
      setPointCost("35");
    } else if (newCat === "Dining Out / Takeout") {
      setPointCost("65");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !estimatedCost) return;

    addGroceryRequest({
      requesterId: activeUserId,
      title: title.trim(),
      category,
      estimatedCost: parseFloat(estimatedCost) || 0,
      pointCost: numericPointCost,
      priority,
      notes: notes.trim(),
    });

    onClose();
    // Reset
    setTitle("");
    setEstimatedCost("");
    setNotes("");
  };

  return (
    <div style={styles.backdrop} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerTitleWrap}>
            <div style={styles.orb}>
              <ShoppingBag size={20} color="#10b981" />
            </div>
            <div>
              <h2 style={styles.title}>Request Grocery or Food Item</h2>
              <span style={styles.subtitle}>
                Requested by {currentUser.name} {currentUser.avatar} • Approval by Sahil & Gloria
              </span>
            </div>
          </div>
          <button style={styles.closeBtn} onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Quick Presets Carousel */}
        <div style={styles.presetSection}>
          <span style={styles.presetHeading}>Popular Household Requests:</span>
          <div style={styles.presetList}>
            {presets.map((p, idx) => (
              <button
                key={idx}
                type="button"
                style={styles.presetChip}
                onClick={() => handleApplyPreset(p)}
              >
                <span>{p.title}</span>
                <span style={styles.presetPts}>
                  {p.pts === "0" ? "Free" : `${p.pts} pts`}
                </span>
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {/* Title */}
          <div style={styles.inputGroup}>
            <label style={styles.label}>Item / Food Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Organic Blueberries, Sushi Takeout, Boba Tea..."
              style={styles.input}
              required
            />
          </div>

          {/* Category & Priority Grid */}
          <div style={styles.row}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Category</label>
              <select
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value)}
                style={styles.select}
              >
                <option value="Groceries">🥦 Groceries & Fresh Pantry (0 Pts)</option>
                <option value="Dining Out / Takeout">🍣 Dining Out / Takeout (Preference)</option>
                <option value="Snacks & Treats">🍫 Snacks & Cosmic Treats (Preference)</option>
                <option value="Household Essentials">🧼 Household Essentials (0 Pts)</option>
              </select>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Estimated Cost ($)</label>
              <input
                type="number"
                step="0.01"
                min="0.5"
                value={estimatedCost}
                onChange={(e) => setEstimatedCost(e.target.value)}
                placeholder="e.g. 18.50"
                style={styles.input}
                required
              />
            </div>
          </div>

          {/* Points Requirement & User Points Check */}
          <div style={styles.pointsConfigBox}>
            <div style={styles.pointsConfigTop}>
              <div style={styles.pointsLabelRow}>
                <Zap size={14} color="#00f0ff" />
                <span style={styles.pointsBoxTitle}>Preference Reward Points Cost:</span>
              </div>
              <div style={styles.userBalanceTag}>
                <span>Your Balance:</span>
                <strong>{userPoints} Pts</strong>
              </div>
            </div>

            <div style={styles.pointsInputRow}>
              <input
                type="number"
                min="0"
                step="5"
                value={pointCost}
                onChange={(e) => setPointCost(e.target.value)}
                style={styles.pointsInput}
              />
              <span style={styles.pointsHint}>
                {numericPointCost === 0
                  ? "Standard essential item (no points required)"
                  : `${numericPointCost} points will be redeemed upon approval`}
              </span>
            </div>

            {numericPointCost > 0 && !hasEnoughPoints && (
              <div style={styles.pointsWarning}>
                <AlertCircle size={14} color="#f59e0b" />
                <span>
                  You need <strong>{numericPointCost - userPoints} more points</strong>. This will be marked as "Needs Action" until you complete more quests!
                </span>
              </div>
            )}
          </div>

          {/* Priority & Notes */}
          <div style={styles.row}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Urgency</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                style={styles.select}
              >
                <option value="medium">Standard Run</option>
                <option value="essential">Essential / Staple</option>
                <option value="high">High Priority</option>
                <option value="treat">Weekend Reward</option>
              </select>
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Notes / Craving Reason</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. For study prep or post-run macros"
                style={styles.input}
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div style={styles.footer}>
            <button type="button" style={styles.cancelBtn} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" style={styles.submitBtn}>
              <Plus size={16} />
              <span>Submit Request</span>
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
    maxWidth: "520px",
    background: "rgba(15, 23, 42, 0.95)",
    border: "1px solid rgba(16, 185, 129, 0.3)",
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.8), 0 0 30px rgba(16, 185, 129, 0.15)",
    borderRadius: "24px",
    padding: "24px",
    color: "#ffffff",
    maxHeight: "90vh",
    overflowY: "auto",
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
  presetSection: {
    background: "rgba(3, 7, 18, 0.5)",
    borderRadius: "12px",
    padding: "10px 12px",
    marginBottom: "16px",
    border: "1px solid rgba(255, 255, 255, 0.05)",
  },
  presetHeading: {
    fontSize: "10px",
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    color: "#94a3b8",
    display: "block",
    marginBottom: "8px",
  },
  presetList: {
    display: "flex",
    gap: "6px",
    overflowX: "auto",
    paddingBottom: "4px",
  },
  presetChip: {
    background: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "8px",
    padding: "4px 10px",
    color: "#cbd5e1",
    fontSize: "11px",
    cursor: "pointer",
    whiteSpace: "nowrap",
    display: "flex",
    alignItems: "center",
    gap: "6px",
    transition: "all 0.15s ease",
  },
  presetPts: {
    fontSize: "10px",
    fontWeight: "700",
    color: "#00f0ff",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  inputGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    flex: 1,
  },
  row: {
    display: "flex",
    gap: "12px",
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
    fontSize: "14px",
    outline: "none",
  },
  select: {
    background: "rgba(3, 7, 18, 0.7)",
    border: "1px solid rgba(255, 255, 255, 0.15)",
    borderRadius: "12px",
    padding: "10px 14px",
    color: "#ffffff",
    fontSize: "13px",
    outline: "none",
    cursor: "pointer",
  },
  pointsConfigBox: {
    background: "rgba(3, 7, 18, 0.5)",
    border: "1px solid rgba(0, 240, 255, 0.2)",
    borderRadius: "14px",
    padding: "12px 14px",
  },
  pointsConfigTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "8px",
  },
  pointsLabelRow: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  pointsBoxTitle: {
    fontSize: "12px",
    fontWeight: "600",
    color: "#cbd5e1",
  },
  userBalanceTag: {
    fontSize: "11px",
    color: "#94a3b8",
    display: "flex",
    gap: "4px",
  },
  pointsInputRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  pointsInput: {
    width: "70px",
    background: "rgba(3, 7, 18, 0.9)",
    border: "1px solid rgba(0, 240, 255, 0.3)",
    borderRadius: "8px",
    padding: "6px 10px",
    color: "#00f0ff",
    fontSize: "14px",
    fontWeight: "700",
    textAlign: "center",
    outline: "none",
  },
  pointsHint: {
    fontSize: "11px",
    color: "#94a3b8",
  },
  pointsWarning: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    marginTop: "8px",
    fontSize: "11px",
    color: "#fbbf24",
    background: "rgba(245, 158, 11, 0.1)",
    padding: "6px 10px",
    borderRadius: "8px",
    border: "1px solid rgba(245, 158, 11, 0.2)",
  },
  footer: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "8px",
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
