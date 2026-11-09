import React from "react";
import { Link } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { ArrowRight, ShoppingBag } from "lucide-react";

export default function BudgetsList() {
  const { finances, realTimeGroceryBudget } = useApp();

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>Category Spending Disciplines</h3>
        <span style={styles.subtitle}>Allocations anchored to monthly wealth targets</span>
      </div>

      <div style={styles.grid}>
        {finances.budgets.map((b) => {
          const isFood = b.category === "Food & Groceries";
          const spent = isFood ? realTimeGroceryBudget.totalAllocated : b.spent;
          const limit = isFood ? realTimeGroceryBudget.monthlyLimit : b.monthlyLimit;
          const ratio = Math.min(100, Math.round((spent / limit) * 100));
          const isWarning = ratio >= 85;

          return (
            <div key={b.category} style={styles.card}>
              <div style={styles.cardHeader}>
                <span style={styles.categoryName}>{b.category}</span>
                <span style={styles.ratioText}>{ratio}%</span>
              </div>

              <div style={styles.amountsRow}>
                <span style={styles.spentAmount}>${spent.toFixed ? spent.toFixed(0) : spent}</span>
                <span style={styles.limitAmount}>/ ${limit.toFixed ? limit.toFixed(0) : limit}</span>
              </div>

              <div style={styles.track}>
                <div
                  style={{
                    ...styles.fill,
                    width: `${ratio}%`,
                    backgroundColor: isWarning ? "#ef4444" : b.color || "#10b981",
                  }}
                />
              </div>

              <div style={styles.footerRow}>
                <span style={styles.remainingText}>
                  ${Math.max(0, limit - spent).toFixed ? Math.max(0, limit - spent).toFixed(0) : Math.max(0, limit - spent)} left this cycle
                </span>
                {isWarning && <span style={styles.warnPill}>Near Limit</span>}
              </div>

              {isFood && (
                <Link to="/groceries" style={styles.foodLink}>
                  <ShoppingBag size={12} color="#10b981" />
                  <span>Grocery & Dining Board</span>
                  <ArrowRight size={12} />
                </Link>
              )}
            </div>
          );
        })}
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
    marginBottom: "24px",
  },
  header: {
    marginBottom: "18px",
    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
    paddingBottom: "14px",
  },
  title: {
    margin: 0,
    fontSize: "1.15rem",
    fontWeight: 700,
    color: "#ffffff",
  },
  subtitle: {
    margin: "3px 0 0 0",
    fontSize: "0.78rem",
    color: "#94a3b8",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "14px",
  },
  card: {
    padding: "14px",
    borderRadius: "14px",
    background: "rgba(11, 15, 25, 0.75)",
    border: "1px solid rgba(255, 255, 255, 0.07)",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "6px",
  },
  categoryName: {
    fontSize: "0.82rem",
    fontWeight: 600,
    color: "#f8fafc",
  },
  ratioText: {
    fontSize: "0.75rem",
    fontWeight: 700,
    color: "#cbd5e1",
  },
  amountsRow: {
    marginBottom: "8px",
  },
  spentAmount: {
    fontSize: "1.1rem",
    fontWeight: 800,
    color: "#ffffff",
  },
  limitAmount: {
    fontSize: "0.8rem",
    color: "#64748b",
    marginLeft: "4px",
  },
  track: {
    height: "6px",
    borderRadius: "3px",
    background: "rgba(255, 255, 255, 0.08)",
    overflow: "hidden",
    marginBottom: "8px",
  },
  fill: {
    height: "100%",
    borderRadius: "3px",
    transition: "width 0.4s ease",
  },
  footerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  remainingText: {
    fontSize: "0.7rem",
    color: "#94a3b8",
  },
  warnPill: {
    fontSize: "0.65rem",
    fontWeight: 700,
    color: "#fca5a5",
    background: "rgba(239, 68, 68, 0.2)",
    padding: "1px 6px",
    borderRadius: "4px",
  },
  foodLink: {
    marginTop: "10px",
    paddingTop: "8px",
    borderTop: "1px solid rgba(255, 255, 255, 0.08)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    textDecoration: "none",
    fontSize: "11px",
    fontWeight: "600",
    color: "#34d399",
  },
};
