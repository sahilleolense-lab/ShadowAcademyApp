import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { sound } from "../utils/audio";
import AddQuestModal from "../components/common/AddQuestModal";
import {
  Home,
  CheckCircle2,
  Sparkles,
  Camera,
  Trash2,
  Plus,
  Check,
  Clock,
  Layers,
} from "lucide-react";

export default function Environmental() {
  const { userTasks, toggleTask, openScannerForTask, currentUser } = useApp();
  const [isAddQuestOpen, setIsAddQuestOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState("All");

  const environmentalTasks = userTasks.filter((t) => t.sphereId === "environmental");
  const todayStr = new Date().toLocaleDateString("en-CA");

  const rooms = ["All", "Command Desk", "Living Sanctuary", "Kitchen Matrix", "Gear Room", "Bedroom"];

  const filteredTasks = environmentalTasks.filter((task) => {
    if (selectedRoom === "All") return true;
    return task.title.toLowerCase().includes(selectedRoom.toLowerCase()) ||
           (task.notes && task.notes.toLowerCase().includes(selectedRoom.toLowerCase()));
  });

  return (
    <div style={styles.page}>
      {/* Banner */}
      <div style={styles.banner}>
        <div style={styles.bannerLeft}>
          <div style={styles.iconCircle}>
            <Home size={24} color="#f97316" />
          </div>
          <div>
            <div style={styles.titleRow}>
              <h1 style={styles.title}>Environmental Energy Hub</h1>
              <span style={styles.badge}>SACRAL CHAKRA (SVADHISHTHANA)</span>
            </div>
            <p style={styles.subtitle}>
              Sanctuary resets, spatial decluttering, pristine desks, and atmospheric harmony for {currentUser.name}
            </p>
          </div>
        </div>

        <button style={styles.addQuestBtn} onClick={() => setIsAddQuestOpen(true)}>
          <Plus size={16} />
          <span>New Space Reset Quest</span>
        </button>
      </div>

      {/* Room Sanctuary Pills */}
      <div style={styles.roomsBar}>
        <span style={styles.roomLabel}>Sanctuary Zone:</span>
        <div style={styles.roomPills}>
          {rooms.map((room) => (
            <button
              key={room}
              style={{
                ...styles.roomBtn,
                ...(selectedRoom === room ? styles.roomBtnActive : {}),
              }}
              onClick={() => {
                setSelectedRoom(room);
                sound.playClick();
              }}
            >
              {room}
            </button>
          ))}
        </div>
      </div>

      {/* Space Resets List */}
      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <h2 style={styles.cardTitle}>Spatial Reset Protocols</h2>
          <span style={styles.badgeCount}>{filteredTasks.length} Protocols</span>
        </div>

        <div style={styles.taskList}>
          {filteredTasks.length === 0 ? (
            <div style={styles.emptyNotice}>
              No space reset quests found in this sanctuary zone.
            </div>
          ) : (
            filteredTasks.map((task) => {
              const isCompleted =
                task.status === "completed" ||
                (task.completionDates && task.completionDates.includes(todayStr));

              return (
                <div
                  key={task.id}
                  style={{
                    ...styles.taskCard,
                    ...(isCompleted ? styles.taskCardCompleted : {}),
                  }}
                >
                  <button
                    style={{
                      ...styles.checkBtn,
                      ...(isCompleted ? styles.checkBtnCompleted : {}),
                    }}
                    onClick={() => toggleTask(task.id)}
                  >
                    {isCompleted && <Check size={14} color="#ffffff" strokeWidth={3} />}
                  </button>

                  <div style={styles.taskBody}>
                    <div style={styles.metaRow}>
                      <span style={styles.durationTag}>
                        <Clock size={11} /> {task.duration || "20 min"}
                      </span>
                      <span style={styles.xpTag}>+{task.xp || 20} XP</span>
                    </div>

                    <h3
                      style={{
                        ...styles.taskTitle,
                        ...(isCompleted ? styles.taskTitleCompleted : {}),
                      }}
                      onClick={() => toggleTask(task.id)}
                    >
                      {task.title}
                    </h3>

                    {task.description && (
                      <p style={styles.taskDesc}>{task.description}</p>
                    )}
                  </div>

                  {task.requiresProof && !isCompleted && (
                    <button
                      style={styles.scanProofBtn}
                      onClick={() => openScannerForTask(task)}
                      title="Upload photo of clean room to verify with AI"
                    >
                      <Camera size={14} />
                      <span>AI Room Verification</span>
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      <AddQuestModal
        isOpen={isAddQuestOpen}
        onClose={() => setIsAddQuestOpen(false)}
        defaultSphereId="environmental"
      />
    </div>
  );
}

const styles = {
  page: {
    maxWidth: "1280px",
    margin: "0 auto",
  },
  banner: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "24px 28px",
    borderRadius: "24px",
    background: "radial-gradient(circle at top right, rgba(249, 115, 22, 0.15) 0%, rgba(15, 23, 42, 0.8) 100%)",
    border: "1px solid rgba(249, 115, 22, 0.25)",
    boxShadow: "0 15px 35px -10px rgba(0, 0, 0, 0.6), 0 0 30px rgba(249, 115, 22, 0.1)",
    marginBottom: "20px",
    flexWrap: "wrap",
    gap: "16px",
  },
  bannerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  iconCircle: {
    width: "52px",
    height: "52px",
    borderRadius: "16px",
    background: "rgba(249, 115, 22, 0.15)",
    border: "1px solid rgba(249, 115, 22, 0.35)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 0 20px rgba(249, 115, 22, 0.25)",
  },
  titleRow: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  title: {
    margin: 0,
    fontSize: "1.4rem",
    fontWeight: 800,
    color: "#ffffff",
  },
  badge: {
    fontSize: "0.68rem",
    fontWeight: 800,
    padding: "2px 8px",
    borderRadius: "6px",
    background: "rgba(249, 115, 22, 0.2)",
    color: "#fdba74",
    border: "1px solid rgba(249, 115, 22, 0.4)",
  },
  subtitle: {
    margin: "4px 0 0 0",
    fontSize: "0.85rem",
    color: "#94a3b8",
  },
  addQuestBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "10px 18px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #f97316 0%, #ea580c 100%)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    color: "#ffffff",
    fontWeight: 700,
    fontSize: "0.85rem",
    cursor: "pointer",
    boxShadow: "0 4px 15px rgba(249, 115, 22, 0.35)",
  },
  roomsBar: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "20px",
    overflowX: "auto",
    paddingBottom: "4px",
  },
  roomLabel: {
    fontSize: "0.8rem",
    color: "#94a3b8",
    fontWeight: 600,
    flexShrink: 0,
  },
  roomPills: {
    display: "flex",
    gap: "8px",
  },
  roomBtn: {
    background: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    color: "#cbd5e1",
    padding: "6px 14px",
    borderRadius: "10px",
    fontSize: "0.8rem",
    fontWeight: 600,
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  roomBtnActive: {
    background: "rgba(249, 115, 22, 0.15)",
    borderColor: "#f97316",
    color: "#ffffff",
    boxShadow: "0 0 10px rgba(249, 115, 22, 0.2)",
  },
  card: {
    padding: "24px",
    borderRadius: "24px",
    background: "rgba(15, 23, 42, 0.65)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "18px",
    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
    paddingBottom: "14px",
  },
  cardTitle: {
    margin: 0,
    fontSize: "1.15rem",
    color: "#ffffff",
    fontWeight: 700,
  },
  badgeCount: {
    fontSize: "0.75rem",
    color: "#f97316",
    background: "rgba(249, 115, 22, 0.15)",
    padding: "2px 8px",
    borderRadius: "9999px",
    fontWeight: 700,
  },
  taskList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  emptyNotice: {
    textAlign: "center",
    padding: "30px",
    color: "#64748b",
    fontSize: "0.85rem",
  },
  taskCard: {
    display: "flex",
    alignItems: "flex-start",
    gap: "14px",
    padding: "16px",
    borderRadius: "16px",
    background: "rgba(11, 15, 25, 0.75)",
    border: "1px solid rgba(255, 255, 255, 0.07)",
    borderLeft: "4px solid #f97316",
    transition: "all 0.2s ease",
  },
  taskCardCompleted: {
    opacity: 0.6,
  },
  checkBtn: {
    width: "24px",
    height: "24px",
    borderRadius: "50%",
    border: "2px solid rgba(255, 255, 255, 0.3)",
    background: "transparent",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    flexShrink: 0,
    marginTop: "2px",
  },
  checkBtnCompleted: {
    backgroundColor: "#f97316",
    borderColor: "#f97316",
  },
  taskBody: {
    flex: 1,
    minWidth: 0,
  },
  metaRow: {
    display: "flex",
    gap: "8px",
    marginBottom: "4px",
  },
  durationTag: {
    fontSize: "0.7rem",
    color: "#94a3b8",
    display: "flex",
    alignItems: "center",
    gap: "3px",
  },
  xpTag: {
    fontSize: "0.68rem",
    fontWeight: 700,
    color: "#00f0ff",
  },
  taskTitle: {
    margin: "0 0 4px 0",
    fontSize: "0.95rem",
    fontWeight: 600,
    color: "#ffffff",
    cursor: "pointer",
  },
  taskTitleCompleted: {
    textDecoration: "line-through",
    color: "#94a3b8",
  },
  taskDesc: {
    margin: 0,
    fontSize: "0.8rem",
    color: "#94a3b8",
  },
  scanProofBtn: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    padding: "6px 12px",
    borderRadius: "8px",
    background: "rgba(249, 115, 22, 0.15)",
    border: "1px solid rgba(249, 115, 22, 0.35)",
    color: "#fdba74",
    fontSize: "0.75rem",
    fontWeight: 600,
    cursor: "pointer",
  },
};
