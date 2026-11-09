import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import AddQuestModal from "../components/common/AddQuestModal";
import TaskSquareCard from "../components/common/TaskSquareCard";
import {
  Users,
  Plus,
  ShoppingBag,
  ArrowRight,
} from "lucide-react";

export default function Family() {
  const { users, userTasks, realTimeGroceryBudget, groceryRequests } = useApp();
  const [isAddQuestOpen, setIsAddQuestOpen] = useState(false);

  const familyTasks = userTasks.filter((t) => t.sphereId === "family");
  const familyMembers = users.filter((u) => u.role !== "superadmin");
  const pendingRequests = (groceryRequests || []).filter((r) => r.status === "pending");

  return (
    <div style={styles.page}>
      {/* Banner */}
      <div style={styles.banner}>
        <div style={styles.bannerLeft}>
          <div style={styles.iconCircle}>
            <Users size={24} color="#eab308" />
          </div>
          <div>
            <div style={styles.titleRow}>
              <h1 style={styles.title}>Family Energy Hub</h1>
              <span style={styles.badge}>SOLAR PLEXUS CHAKRA (MANIPURA)</span>
            </div>
            <p style={styles.subtitle}>
              Unbreakable kinship, shared household stewardship, and loving presence for Sahil, Gloria, Evelyn & Charlee
            </p>
          </div>
        </div>

        <button style={styles.addQuestBtn} onClick={() => setIsAddQuestOpen(true)}>
          <Plus size={16} />
          <span>New Family Quest</span>
        </button>
      </div>

      {/* Household Grocery & Dining Out Requests Hub Preview */}
      <div style={styles.groceryPreviewCard}>
        <div style={styles.groceryPreviewLeft}>
          <div style={styles.groceryIconOrb}>
            <ShoppingBag size={20} color="#10b981" />
          </div>
          <div>
            <div style={styles.groceryPreviewTitleRow}>
              <h3 style={styles.groceryPreviewTitle}>Household Grocery & Dining Board</h3>
              <span style={styles.groceryPreviewBadge}>Governed by Sahil & Gloria</span>
            </div>
            <p style={styles.groceryPreviewSub}>
              Real-time grocery pool: <strong>${realTimeGroceryBudget.remaining.toFixed(2)} available</strong> (${realTimeGroceryBudget.spentFromTransactions.toFixed(2)} spent) • {pendingRequests.length} pending review
            </p>
          </div>
        </div>

        <Link to="/groceries" style={styles.openGroceryBtn}>
          <span>Open Grocery Board</span>
          <ArrowRight size={15} />
        </Link>
      </div>

      {/* Kinship Roster Cards */}
      <div style={styles.rosterGrid}>
        {familyMembers.map((member) => (
          <div key={member.id} style={styles.memberCard}>
            <div style={styles.memberAvatarWrap}>
              <span style={styles.memberEmoji}>{member.avatar}</span>
            </div>
            <div style={styles.memberInfo}>
              <div style={styles.memberNameRow}>
                <h3 style={styles.memberName}>{member.name}</h3>
                <span style={styles.memberLvl}>LVL {member.level}</span>
              </div>
              <span style={styles.memberTitle}>{member.title}</span>
              <span style={styles.streakText}>🔥 {member.streak}d streak</span>
            </div>
          </div>
        ))}
      </div>

      {/* Family Quests */}
      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <h2 style={styles.cardTitle}>Kinship Quests & Shared Rituals</h2>
          <span style={styles.badgeCount}>{familyTasks.length} Quests</span>
        </div>

        {familyTasks.length === 0 ? (
          <div style={styles.emptyNotice}>
            No family quests logged today. Click "+ New Family Quest" to schedule shared time!
          </div>
        ) : (
          <div style={styles.taskGrid}>
            {familyTasks.map((task) => (
              <TaskSquareCard key={task.id} task={task} />
            ))}
          </div>
        )}
      </div>

      <AddQuestModal
        isOpen={isAddQuestOpen}
        onClose={() => setIsAddQuestOpen(false)}
        defaultSphereId="family"
      />
    </div>
  );
}

const styles = {
  page: {
    maxWidth: "1280px",
    margin: "0 auto",
  },
  groceryPreviewCard: {
    background: "radial-gradient(circle at top right, rgba(16, 185, 129, 0.12) 0%, rgba(15, 23, 42, 0.8) 100%)",
    border: "1px solid rgba(16, 185, 129, 0.25)",
    borderRadius: "18px",
    padding: "16px 20px",
    marginBottom: "24px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "14px",
  },
  groceryPreviewLeft: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  groceryIconOrb: {
    width: "42px",
    height: "42px",
    borderRadius: "12px",
    background: "rgba(16, 185, 129, 0.15)",
    border: "1px solid rgba(16, 185, 129, 0.3)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  groceryPreviewTitleRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  groceryPreviewTitle: {
    margin: 0,
    fontSize: "16px",
    fontWeight: "700",
    color: "#ffffff",
  },
  groceryPreviewBadge: {
    fontSize: "10px",
    fontWeight: "700",
    color: "#34d399",
    background: "rgba(16, 185, 129, 0.12)",
    padding: "2px 8px",
    borderRadius: "10px",
  },
  groceryPreviewSub: {
    margin: "3px 0 0 0",
    fontSize: "12px",
    color: "#94a3b8",
  },
  openGroceryBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 16px",
    borderRadius: "12px",
    background: "rgba(16, 185, 129, 0.15)",
    border: "1px solid rgba(16, 185, 129, 0.35)",
    color: "#34d399",
    fontSize: "12px",
    fontWeight: "600",
    textDecoration: "none",
    transition: "all 0.2s ease",
  },
  banner: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "24px 28px",
    borderRadius: "24px",
    background: "radial-gradient(circle at top right, rgba(234, 179, 8, 0.15) 0%, rgba(15, 23, 42, 0.8) 100%)",
    border: "1px solid rgba(234, 179, 8, 0.25)",
    boxShadow: "0 15px 35px -10px rgba(0, 0, 0, 0.6), 0 0 30px rgba(234, 179, 8, 0.1)",
    marginBottom: "24px",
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
    background: "rgba(234, 179, 8, 0.15)",
    border: "1px solid rgba(234, 179, 8, 0.35)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 0 20px rgba(234, 179, 8, 0.25)",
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
    background: "rgba(234, 179, 8, 0.2)",
    color: "#fde047",
    border: "1px solid rgba(234, 179, 8, 0.4)",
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
    background: "linear-gradient(135deg, #eab308 0%, #ca8a04 100%)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    color: "#ffffff",
    fontWeight: 700,
    fontSize: "0.85rem",
    cursor: "pointer",
    boxShadow: "0 4px 15px rgba(234, 179, 8, 0.35)",
  },
  rosterGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "14px",
    marginBottom: "24px",
  },
  memberCard: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    padding: "16px",
    borderRadius: "16px",
    background: "rgba(15, 23, 42, 0.65)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
  },
  memberAvatarWrap: {
    width: "48px",
    height: "48px",
    borderRadius: "12px",
    background: "rgba(255, 255, 255, 0.06)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  memberEmoji: {
    fontSize: "1.6rem",
  },
  memberInfo: {
    flex: 1,
  },
  memberNameRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  memberName: {
    margin: 0,
    fontSize: "1rem",
    fontWeight: 700,
    color: "#ffffff",
  },
  memberLvl: {
    fontSize: "0.68rem",
    color: "#eab308",
    fontWeight: 700,
  },
  memberTitle: {
    display: "block",
    fontSize: "0.75rem",
    color: "#94a3b8",
    marginBottom: "2px",
  },
  streakText: {
    fontSize: "0.7rem",
    color: "#f59e0b",
    fontWeight: 600,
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
    color: "#eab308",
    background: "rgba(234, 179, 8, 0.15)",
    padding: "2px 8px",
    borderRadius: "9999px",
    fontWeight: 700,
  },
  taskGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
    gap: "16px",
  },
  emptyNotice: {
    textAlign: "center",
    padding: "30px",
    color: "#64748b",
    fontSize: "0.85rem",
  },
};
