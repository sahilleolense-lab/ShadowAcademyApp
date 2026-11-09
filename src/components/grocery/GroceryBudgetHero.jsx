import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { sound } from "../../utils/audio";
import {
  ShoppingBag,
  Plus,
  ShieldCheck,
  Lock,
  Sparkles,
  TrendingUp,
  AlertCircle,
} from "lucide-react";
import AdjustBudgetModal from "./AdjustBudgetModal";

export default function GroceryBudgetHero() {
  const { realTimeGroceryBudget, isGroceryApprover, currentUser } = useApp();
  const [isAdjustOpen, setIsAdjustOpen] = useState(false);

  const {
    monthlyLimit,
    month,
    spentFromTransactions,
    approvedCommittedAmount,
    totalAllocated,
    remaining,
    percentSpent,
    categoryTotals,
  } = realTimeGroceryBudget;

  const isLowBudget = remaining < 100;
  const isOverBudget = totalAllocated > monthlyLimit;

  const handleOpenAdjust = () => {
    if (!isGroceryApprover) {
      sound.playDecline();
      alert("Only Sahil and Gloria have administrative authority to adjust the monthly grocery budget.");
      return;
    }
    sound.playClick();
    setIsAdjustOpen(true);
  };

  return (
    <div style={styles.heroCard}>
      {/* Top Header Row */}
      <div style={styles.topRow}>
        <div style={styles.titleWrap}>
          <div style={styles.iconOrb}>
            <ShoppingBag size={24} color="#10b981" />
          </div>
          <div>
            <div style={styles.titleLine}>
              <h2 style={styles.title}>Real-Time Grocery & Food Budget</h2>
              <span style={styles.monthBadge}>{month}</span>
            </div>
            <p style={styles.subtitle}>
              Shared household nutrition pool, dining out preferences, and live transaction synchronization
            </p>
          </div>
        </div>

        {/* Approver Authority Pill & Add Budget Button */}
        <div style={styles.actionsWrap}>
          <div style={styles.approverTag}>
            <ShieldCheck size={14} color="#10b981" />
            <span>Governed by Sahil 👑 & Gloria 🌸</span>
          </div>

          {isGroceryApprover ? (
            <button style={styles.adjustBtn} onClick={handleOpenAdjust}>
              <Plus size={16} />
              <span>Add / Adjust Budget</span>
            </button>
          ) : (
            <div
              style={styles.lockedTag}
              title="Only Sahil and Gloria can adjust the monthly grocery budget"
              onClick={handleOpenAdjust}
            >
              <Lock size={13} color="#94a3b8" />
              <span>Budget locked ({currentUser.name})</span>
            </div>
          )}
        </div>
      </div>

      {/* Primary Financial Metric Cards */}
      <div style={styles.metricsGrid}>
        {/* Total Monthly Limit */}
        <div style={styles.metricCard}>
          <span style={styles.metricLabel}>Total Monthly Budget</span>
          <div style={styles.metricValue}>${monthlyLimit.toFixed(2)}</div>
          <span style={styles.metricSub}>Monthly household allocation</span>
        </div>

        {/* Spent from Transactions */}
        <div style={styles.metricCard}>
          <span style={styles.metricLabel}>Spent in Ledger</span>
          <div style={{ ...styles.metricValue, color: "#f59e0b" }}>
            ${spentFromTransactions.toFixed(2)}
          </div>
          <span style={styles.metricSub}>Cleared bank & receipt expenses</span>
        </div>

        {/* Approved Pending Purchases */}
        <div style={styles.metricCard}>
          <span style={styles.metricLabel}>Approved In Cart</span>
          <div style={{ ...styles.metricValue, color: "#a855f7" }}>
            ${approvedCommittedAmount.toFixed(2)}
          </div>
          <span style={styles.metricSub}>Pending store run / delivery</span>
        </div>

        {/* Remaining Available */}
        <div
          style={{
            ...styles.metricCard,
            ...styles.remainingCard,
            ...(isLowBudget ? styles.remainingWarning : {}),
            ...(isOverBudget ? styles.remainingOver : {}),
          }}
        >
          <div style={styles.remainingHeader}>
            <span style={styles.metricLabel}>Remaining Available</span>
            <Sparkles size={14} color="#10b981" />
          </div>
          <div style={{ ...styles.metricValue, color: isLowBudget ? "#ef4444" : "#10b981" }}>
            ${remaining.toFixed(2)}
          </div>
          <span style={styles.metricSub}>
            {isOverBudget ? "⚠️ Exceeded monthly target" : `${100 - percentSpent}% available this month`}
          </span>
        </div>
      </div>

      {/* Progress Bar & Health Status */}
      <div style={styles.progressSection}>
        <div style={styles.progressHeader}>
          <div style={styles.progressInfo}>
            <TrendingUp size={14} color="#94a3b8" />
            <span style={styles.progressLabel}>
              Budget Burn Rate: <strong>{percentSpent}% allocated</strong>
            </span>
          </div>
          {isLowBudget && (
            <div style={styles.warningPill}>
              <AlertCircle size={13} color="#ef4444" />
              <span>Low funds remaining</span>
            </div>
          )}
        </div>

        <div style={styles.progressTrack}>
          <div
            style={{
              ...styles.progressBar,
              width: `${Math.min(100, percentSpent)}%`,
              background:
                percentSpent > 90
                  ? "linear-gradient(90deg, #f59e0b, #ef4444)"
                  : percentSpent > 70
                  ? "linear-gradient(90deg, #10b981, #f59e0b)"
                  : "linear-gradient(90deg, #00f0ff, #10b981)",
              boxShadow:
                percentSpent > 90
                  ? "0 0 15px rgba(239, 68, 68, 0.5)"
                  : "0 0 12px rgba(16, 185, 129, 0.4)",
            }}
          />
        </div>
      </div>

      {/* Real-time Category Breakdown Pills */}
      <div style={styles.categoryPillsRow}>
        <div style={styles.categoryPill}>
          <span style={styles.categoryIcon}>🥦</span>
          <span style={styles.categoryName}>Groceries:</span>
          <span style={styles.categoryVal}>${categoryTotals.groceries.toFixed(2)}</span>
        </div>
        <div style={styles.categoryPill}>
          <span style={styles.categoryIcon}>🍣</span>
          <span style={styles.categoryName}>Dining Out:</span>
          <span style={styles.categoryVal}>${categoryTotals.diningOut.toFixed(2)}</span>
        </div>
        <div style={styles.categoryPill}>
          <span style={styles.categoryIcon}>🍫</span>
          <span style={styles.categoryName}>Treats & Snacks:</span>
          <span style={styles.categoryVal}>${categoryTotals.treats.toFixed(2)}</span>
        </div>
        <div style={styles.categoryPill}>
          <span style={styles.categoryIcon}>🧼</span>
          <span style={styles.categoryName}>Household Essentials:</span>
          <span style={styles.categoryVal}>${categoryTotals.essentials.toFixed(2)}</span>
        </div>
      </div>

      <AdjustBudgetModal
        isOpen={isAdjustOpen}
        onClose={() => setIsAdjustOpen(false)}
      />
    </div>
  );
}

const styles = {
  heroCard: {
    background: "radial-gradient(circle at top right, rgba(16, 185, 129, 0.12) 0%, rgba(15, 23, 42, 0.85) 100%)",
    border: "1px solid rgba(16, 185, 129, 0.25)",
    boxShadow: "0 15px 35px -10px rgba(0, 0, 0, 0.6), 0 0 25px rgba(16, 185, 129, 0.1)",
    borderRadius: "24px",
    padding: "24px 28px",
    marginBottom: "24px",
    position: "relative",
    backdropFilter: "blur(12px)",
  },
  topRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    flexWrap: "wrap",
    gap: "16px",
    marginBottom: "20px",
  },
  titleWrap: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  iconOrb: {
    width: "52px",
    height: "52px",
    borderRadius: "16px",
    background: "rgba(16, 185, 129, 0.15)",
    border: "1px solid rgba(16, 185, 129, 0.35)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 0 20px rgba(16, 185, 129, 0.25)",
  },
  titleLine: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
  },
  title: {
    margin: 0,
    fontSize: "22px",
    fontWeight: "700",
    color: "#ffffff",
    letterSpacing: "-0.01em",
  },
  monthBadge: {
    fontSize: "11px",
    fontWeight: "700",
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    padding: "4px 10px",
    borderRadius: "20px",
    background: "rgba(16, 185, 129, 0.15)",
    border: "1px solid rgba(16, 185, 129, 0.3)",
    color: "#34d399",
  },
  subtitle: {
    margin: "4px 0 0 0",
    fontSize: "13px",
    color: "#94a3b8",
  },
  actionsWrap: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
  },
  approverTag: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    background: "rgba(16, 185, 129, 0.08)",
    border: "1px solid rgba(16, 185, 129, 0.2)",
    padding: "6px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    color: "#6ee7b7",
    fontWeight: "500",
  },
  adjustBtn: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "8px 16px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
    border: "none",
    color: "#ffffff",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer",
    boxShadow: "0 0 15px rgba(16, 185, 129, 0.3)",
    transition: "all 0.2s ease",
  },
  lockedTag: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    background: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    padding: "6px 12px",
    borderRadius: "12px",
    fontSize: "12px",
    color: "#94a3b8",
    cursor: "not-allowed",
  },
  metricsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "14px",
    marginBottom: "20px",
  },
  metricCard: {
    background: "rgba(3, 7, 18, 0.55)",
    border: "1px solid rgba(255, 255, 255, 0.07)",
    borderRadius: "16px",
    padding: "16px",
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  remainingCard: {
    background: "radial-gradient(circle at top right, rgba(16, 185, 129, 0.15) 0%, rgba(3, 7, 18, 0.6) 100%)",
    border: "1px solid rgba(16, 185, 129, 0.35)",
  },
  remainingWarning: {
    border: "1px solid rgba(239, 68, 68, 0.4)",
    background: "radial-gradient(circle at top right, rgba(239, 68, 68, 0.15) 0%, rgba(3, 7, 18, 0.6) 100%)",
  },
  remainingOver: {
    border: "1px solid rgba(239, 68, 68, 0.6)",
  },
  remainingHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  metricLabel: {
    fontSize: "11px",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    color: "#94a3b8",
  },
  metricValue: {
    fontSize: "24px",
    fontWeight: "700",
    color: "#ffffff",
    letterSpacing: "-0.02em",
  },
  metricSub: {
    fontSize: "11px",
    color: "#64748b",
  },
  progressSection: {
    background: "rgba(3, 7, 18, 0.4)",
    border: "1px solid rgba(255, 255, 255, 0.06)",
    borderRadius: "14px",
    padding: "14px 16px",
    marginBottom: "18px",
  },
  progressHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "8px",
  },
  progressInfo: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  progressLabel: {
    fontSize: "12px",
    color: "#94a3b8",
  },
  warningPill: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    fontSize: "11px",
    fontWeight: "600",
    color: "#ef4444",
  },
  progressTrack: {
    height: "8px",
    borderRadius: "4px",
    background: "rgba(255, 255, 255, 0.08)",
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    borderRadius: "4px",
    transition: "width 0.4s ease",
  },
  categoryPillsRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
  },
  categoryPill: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    background: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "10px",
    padding: "6px 12px",
    fontSize: "12px",
  },
  categoryIcon: {
    fontSize: "14px",
  },
  categoryName: {
    color: "#94a3b8",
  },
  categoryVal: {
    color: "#ffffff",
    fontWeight: "600",
  },
};
