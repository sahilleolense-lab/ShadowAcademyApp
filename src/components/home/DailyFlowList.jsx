import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { SPHERE_LIST } from "../../data/sphereConfig";
import { sound } from "../../utils/audio";
import TaskSquareCard from "../common/TaskSquareCard";
import { Layers } from "lucide-react";

export default function DailyFlowList({ onOpenAddModal }) {
  const { todayTasks, canManageTasks, openNewTaskModal } = useApp();
  const [activeFilter, setActiveFilter] = useState("all");

  const filteredTasks = todayTasks.filter((task) => {
    if (activeFilter === "all") return true;
    return task.sphereId === activeFilter;
  });

  return (
    <div style={styles.container}>
      {/* Header & Sphere Filter Pills */}
      <div style={styles.header}>
        <div style={styles.titleWrap}>
          <div style={styles.titleIconRow}>
            <Layers size={18} color="#00f0ff" />
            <h3 style={styles.title}>Daily Flow Quests & Sub-Tasks</h3>
          </div>
          <span style={styles.countBadge}>{filteredTasks.length} Quests Active</span>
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
            All Spheres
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

      {/* Responsive Square Cards Grid */}
      {filteredTasks.length === 0 ? (
        <div style={styles.emptyState}>
          <p style={styles.emptyText}>No quests found for this sphere filter today.</p>
          {canManageTasks && (
            <button
              style={styles.addBtn}
              onClick={() => {
                sound.playClick();
                openNewTaskModal("physical", "charlee");
              }}
            >
              + Create New Quest
            </button>
          )}
        </div>
      ) : (
        <div style={styles.taskGrid}>
          {filteredTasks.map((task) => (
            <TaskSquareCard key={task.id} task={task} />
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    borderRadius: "24px",
    background: "rgba(12, 18, 36, 0.68)",
    backdropFilter: "blur(28px) saturate(180%)",
    WebkitBackdropFilter: "blur(28px) saturate(180%)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    padding: "24px",
    boxShadow: "0 18px 45px -10px rgba(0, 0, 0, 0.75), inset 0 1px 1px 0 rgba(255, 255, 255, 0.18)",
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
  titleIconRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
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
  taskGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
    gap: "16px",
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
};
