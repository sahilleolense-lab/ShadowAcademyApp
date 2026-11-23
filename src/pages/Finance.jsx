import React from "react";
import StatementFinanceHub from "../components/finance/StatementFinanceHub";
import TaskSquareCard from "../components/common/TaskSquareCard";
import { useApp } from "../context/AppContext";
import { sound } from "../utils/audio";
import { Coins, Plus, Sparkles, ShieldCheck } from "lucide-react";

export default function Finance() {
  const {
    userTasks,
    canManageTasks,
    openNewTaskModal,
    taskAssigneeFilter,
    setTaskAssigneeFilter,
  } = useApp();

  const financeTasks = userTasks.filter((t) => t.sphereId === "finance");

  return (
    <div style={styles.page}>
      {/* 1. Rydoo-Style Live Statement Expense Tracker */}
      <StatementFinanceHub />

      {/* 2. Family Financial Quests & Stewardship Tasks (Health vs Finance routing) */}
      <div style={styles.questsSection}>
        <div style={styles.sectionHeader}>
          <div style={styles.sectionHeaderLeft}>
            <div style={styles.headerIconBox}>
              <Coins size={20} color="#10b981" />
            </div>
            <div>
              <div style={styles.titleRow}>
                <h2 style={styles.sectionTitle}>Financial Quests & Stewardship Tasks</h2>
                <span style={styles.questCountPill}>{financeTasks.length} Quests Active</span>
              </div>
              <p style={styles.sectionSubtitle}>
                Receipt scanning, debit card audits, allowance savings, and family financial discipline.
              </p>
            </div>
          </div>

          <div style={styles.headerRightActions}>
            {/* Assignee filter for Supervisors */}
            {canManageTasks && (
              <div style={styles.assigneeFilterRow}>
                <span style={styles.filterLabel}>Assignee:</span>
                {[
                  { id: "all", label: "All Family", avatar: "👨‍👩‍👧‍👦" },
                  { id: "charlee", label: "Charlie", avatar: "🛡️" },
                  { id: "evelyn", label: "Evie", avatar: "⚡" },
                  { id: "sahil", label: "Sahil", avatar: "👑" },
                  { id: "gloria", label: "Gloria", avatar: "🌸" },
                ].map((filter) => {
                  const isSelected = taskAssigneeFilter === filter.id;
                  return (
                    <button
                      key={filter.id}
                      style={{
                        ...styles.filterPill,
                        ...(isSelected ? styles.filterPillActive : {}),
                      }}
                      onClick={() => {
                        setTaskAssigneeFilter(filter.id);
                        sound.playClick();
                      }}
                    >
                      <span>{filter.avatar}</span>
                      <span>{filter.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Only Sahil & Gloria have authority to create financial tasks */}
            {canManageTasks && (
              <button
                style={styles.addQuestBtn}
                onClick={() => openNewTaskModal("finance", "charlee")}
                title="Assign Financial Quest to Charlie, Evie, or Family"
              >
                <Plus size={15} />
                <span>+ New Financial Task</span>
              </button>
            )}
          </div>
        </div>

        {/* Task Grid */}
        {financeTasks.length > 0 ? (
          <div style={styles.taskGrid}>
            {financeTasks.map((task) => (
              <TaskSquareCard key={task.id} task={task} />
            ))}
          </div>
        ) : (
          <div style={styles.emptyState}>
            <Coins size={36} color="#64748b" style={{ opacity: 0.6 }} />
            <p style={styles.emptyTitle}>No financial tasks found for this view</p>
            <p style={styles.emptyDesc}>
              {canManageTasks
                ? "Click '+ New Financial Task' to assign a receipt scan, allowance savings, or ledger audit."
                : "No financial tasks currently assigned to you."}
            </p>
            {canManageTasks && (
              <button
                style={styles.emptyBtn}
                onClick={() => openNewTaskModal("finance", "charlee")}
              >
                <Plus size={14} />
                <span>Assign Financial Task</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    maxWidth: "1380px",
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    gap: "28px",
  },
  questsSection: {
    padding: "24px",
    borderRadius: "20px",
    background: "rgba(11, 15, 25, 0.75)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    boxShadow: "0 10px 30px -10px rgba(0, 0, 0, 0.6)",
  },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "14px",
    marginBottom: "20px",
    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
    paddingBottom: "16px",
  },
  sectionHeaderLeft: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    minWidth: 0,
  },
  headerIconBox: {
    width: "40px",
    height: "40px",
    borderRadius: "12px",
    backgroundColor: "rgba(16, 185, 129, 0.15)",
    border: "1px solid rgba(16, 185, 129, 0.35)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  titleRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
  },
  sectionTitle: {
    margin: 0,
    fontSize: "1.15rem",
    color: "#ffffff",
    fontWeight: 700,
  },
  sectionSubtitle: {
    margin: "3px 0 0 0",
    fontSize: "0.78rem",
    color: "#94a3b8",
  },
  questCountPill: {
    fontSize: "0.72rem",
    color: "#10b981",
    background: "rgba(16, 185, 129, 0.15)",
    border: "1px solid rgba(16, 185, 129, 0.3)",
    padding: "2px 8px",
    borderRadius: "10px",
    fontWeight: 700,
  },
  headerRightActions: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
  },
  assigneeFilterRow: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    flexWrap: "wrap",
  },
  filterLabel: {
    fontSize: "0.72rem",
    fontWeight: 700,
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: "0.04em",
    marginRight: "2px",
  },
  filterPill: {
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    padding: "4px 8px",
    borderRadius: "8px",
    backgroundColor: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    color: "#94a3b8",
    fontSize: "0.72rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.15s ease",
  },
  filterPillActive: {
    backgroundColor: "rgba(16, 185, 129, 0.2)",
    borderColor: "#10b981",
    color: "#ffffff",
    fontWeight: 700,
    boxShadow: "0 0 10px rgba(16, 185, 129, 0.3)",
  },
  addQuestBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 14px",
    borderRadius: "10px",
    background: "linear-gradient(135deg, rgba(16, 185, 129, 0.25) 0%, rgba(5, 150, 105, 0.35) 100%)",
    border: "1px solid #10b981",
    boxShadow: "0 0 14px rgba(16, 185, 129, 0.25)",
    color: "#ffffff",
    fontSize: "0.82rem",
    fontWeight: 700,
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  taskGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
    gap: "16px",
  },
  emptyState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "36px 16px",
    textAlign: "center",
    gap: "8px",
  },
  emptyTitle: {
    margin: 0,
    fontSize: "0.95rem",
    fontWeight: 700,
    color: "#cbd5e1",
  },
  emptyDesc: {
    margin: 0,
    fontSize: "0.78rem",
    color: "#64748b",
    maxWidth: "400px",
  },
  emptyBtn: {
    marginTop: "8px",
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "6px 12px",
    borderRadius: "8px",
    backgroundColor: "rgba(16, 185, 129, 0.15)",
    border: "1px solid rgba(16, 185, 129, 0.35)",
    color: "#10b981",
    fontSize: "0.78rem",
    fontWeight: 600,
    cursor: "pointer",
  },
};
