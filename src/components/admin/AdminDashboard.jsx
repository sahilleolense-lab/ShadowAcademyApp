import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { sound } from "../../utils/audio";
import {
  ShieldAlert,
  Crown,
  Users,
  Database,
  Download,
  Upload,
  RefreshCw,
  TrendingUp,
  Award,
  Flame,
  CheckCircle2,
  FileText,
  Trash2,
  Key,
} from "lucide-react";

export default function AdminDashboard() {
  const {
    users,
    tasks,
    finances,
    scannedDocuments,
    groceryBudget,
    groceryRequests,
    pantryInventory,
    switchUser,
    activeUserId,
    resetToFactoryDefault,
  } = useApp();

  const [activeTab, setActiveTab] = useState("leaderboard"); // 'leaderboard' | 'household' | 'audit' | 'system'

  // Household aggregate metrics
  const totalHouseholdWealth = finances.accounts.reduce((sum, a) => sum + a.balance, 0);
  const totalBillsPending = finances.bills
    .filter((b) => b.status !== "paid")
    .reduce((sum, b) => sum + b.amount, 0);

  // Export system backup
  const handleExportBackup = () => {
    sound.playClick();
    const data = {
      users,
      tasks,
      finances,
      groceryBudget,
      groceryRequests,
      pantryInventory,
      scannedDocuments,
      exportedAt: new Date().toISOString(),
      version: "2.0.0",
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `shadow_academy_backup_${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={styles.container}>
      {/* Super Admin Top Header */}
      <div style={styles.header}>
        <div style={styles.titleWrap}>
          <div style={styles.adminBadge}>
            <Crown size={22} color="#00f0ff" />
          </div>
          <div>
            <div style={styles.titleRow}>
              <h1 style={styles.title}>Super Admin Command Center</h1>
              <span style={styles.rootBadge}>ROOT PRIVILEGES ACTIVE</span>
            </div>
            <p style={styles.subtitle}>
              Universal family governance, multi-tenant state isolation, and audit logs
            </p>
          </div>
        </div>

        {/* Tab Controls */}
        <div style={styles.tabRow}>
          {[
            { id: "leaderboard", label: "Family Leaderboard", icon: Users },
            { id: "household", label: "Household Aggregates", icon: TrendingUp },
            { id: "audit", label: "AI Scans & Audit", icon: FileText },
            { id: "system", label: "System Matrix", icon: Database },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                style={{
                  ...styles.tabBtn,
                  ...(isActive ? styles.tabBtnActive : {}),
                }}
                onClick={() => {
                  setActiveTab(tab.id);
                  sound.playClick();
                }}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab 1: Family Leaderboard */}
      {activeTab === "leaderboard" && (
        <div style={styles.leaderboardSection}>
          <div style={styles.userGrid}>
            {users.map((u, index) => {
              const isCurrent = u.id === activeUserId;
              const userTasks = tasks.filter((t) => t.userId === u.id);
              const completedTasks = userTasks.filter((t) => t.status === "completed");

              return (
                <div
                  key={u.id}
                  style={{
                    ...styles.userAdminCard,
                    ...(isCurrent ? styles.userAdminCardActive : {}),
                  }}
                >
                  <div style={styles.userCardHeader}>
                    <div style={styles.userAvatarWrap}>
                      <span style={styles.userAvatarEmoji}>{u.avatar}</span>
                      {isCurrent && <div style={styles.activeDot} />}
                    </div>

                    <div style={styles.userMainInfo}>
                      <div style={styles.userNameRow}>
                        <h3 style={styles.cardName}>{u.name}</h3>
                        <span style={styles.cardLevel}>LVL {u.level}</span>
                      </div>
                      <span style={styles.cardTitle}>{u.title}</span>
                    </div>

                    <div style={styles.rankNum}>#{index + 1}</div>
                  </div>

                  <p style={styles.cardBio}>{u.bio}</p>

                  <div style={styles.metricRow}>
                    <div style={styles.metricItem}>
                      <span style={styles.metricVal}>🔥 {u.streak}d</span>
                      <span style={styles.metricLbl}>Streak</span>
                    </div>
                    <div style={styles.metricItem}>
                      <span style={styles.metricVal}>⚡ {u.totalXp}</span>
                      <span style={styles.metricLbl}>Total XP</span>
                    </div>
                    <div style={styles.metricItem}>
                      <span style={styles.metricVal}>
                        {completedTasks.length}/{userTasks.length}
                      </span>
                      <span style={styles.metricLbl}>Quests Done</span>
                    </div>
                  </div>

                  <button
                    style={{
                      ...styles.switchUserBtn,
                      ...(isCurrent ? styles.switchUserBtnActive : {}),
                    }}
                    onClick={() => {
                      switchUser(u.id);
                      sound.playClick();
                    }}
                  >
                    {isCurrent ? "Current Active Soul Vessel" : `Assume Identity: ${u.name}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 2: Household Aggregates */}
      {activeTab === "household" && (
        <div style={styles.householdSection}>
          <div style={styles.statsSummaryGrid}>
            <div style={styles.statBox}>
              <span style={styles.statBoxLabel}>Total Household Net Liquidity</span>
              <span style={{ ...styles.statBoxValue, color: "#10b981" }}>
                ${totalHouseholdWealth.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </span>
              <span style={styles.statBoxHint}>Across Sahil, Gloria, Evelyn, Charlee accounts</span>
            </div>

            <div style={styles.statBox}>
              <span style={styles.statBoxLabel}>Pending Household Bills</span>
              <span style={{ ...styles.statBoxValue, color: "#f59e0b" }}>
                ${totalBillsPending.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </span>
              <span style={styles.statBoxHint}>Rent, fiber internet, power, wellness passes</span>
            </div>

            <div style={styles.statBox}>
              <span style={styles.statBoxLabel}>Total Active Quests</span>
              <span style={{ ...styles.statBoxValue, color: "#00f0ff" }}>
                {tasks.length} Quests
              </span>
              <span style={styles.statBoxHint}>Active across 7 celestial spheres</span>
            </div>

            <div style={styles.statBox}>
              <span style={styles.statBoxLabel}>AI Documents Scanned</span>
              <span style={{ ...styles.statBoxValue, color: "#a855f7" }}>
                {scannedDocuments.length} Documents
              </span>
              <span style={styles.statBoxHint}>Bank statements, bills, food receipts & proofs</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: AI Scans & Audit */}
      {activeTab === "audit" && (
        <div style={styles.auditSection}>
          <h3 style={styles.sectionSubtitle}>AI Multimodal Document Archive</h3>
          {scannedDocuments.length === 0 ? (
            <div style={styles.emptyNotice}>
              No documents scanned yet. Use the AI Scanner in the top bar to scan bank statements, bills, or food receipts.
            </div>
          ) : (
            <div style={styles.auditList}>
              {scannedDocuments.map((doc) => (
                <div key={doc.id} style={styles.auditCard}>
                  <div style={styles.auditHeader}>
                    <span style={styles.auditType}>[{doc.type?.toUpperCase()}]</span>
                    <span style={styles.auditTime}>
                      {new Date(doc.scannedAt).toLocaleString()}
                    </span>
                  </div>
                  <p style={styles.auditSummary}>{doc.aiSummary}</p>
                  <div style={styles.auditFooter}>
                    <span>File: {doc.fileName} ({doc.fileSize})</span>
                    <span>User: {doc.userId}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: System Matrix & Backups */}
      {activeTab === "system" && (
        <div style={styles.systemSection}>
          <div style={styles.systemCard}>
            <h3 style={styles.systemCardTitle}>System State Export & Import</h3>
            <p style={styles.systemCardDesc}>
              Full cryptographic JSON snapshot containing all 5 user profiles, quests, bank ledger, and audit history.
            </p>
            <div style={styles.btnRow}>
              <button style={styles.backupBtn} onClick={handleExportBackup}>
                <Download size={15} />
                <span>Export System JSON</span>
              </button>
              <button
                style={styles.resetBtn}
                onClick={() => {
                  if (window.confirm("Reset all state to factory default?")) {
                    resetToFactoryDefault();
                  }
                }}
              >
                <RefreshCw size={15} />
                <span>Reset Factory Demo Data</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    borderRadius: "24px",
    background: "rgba(15, 23, 42, 0.7)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(0, 240, 255, 0.25)",
    boxShadow: "0 20px 45px -15px rgba(0, 0, 0, 0.8), 0 0 35px rgba(0, 240, 255, 0.15)",
    padding: "24px",
    marginBottom: "28px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "24px",
    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
    paddingBottom: "18px",
    flexWrap: "wrap",
    gap: "16px",
  },
  titleWrap: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  adminBadge: {
    width: "48px",
    height: "48px",
    borderRadius: "14px",
    background: "linear-gradient(135deg, rgba(0, 240, 255, 0.2), rgba(124, 58, 237, 0.2))",
    border: "1px solid rgba(0, 240, 255, 0.4)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 0 20px rgba(0, 240, 255, 0.3)",
  },
  titleRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  title: {
    margin: 0,
    fontSize: "1.3rem",
    fontWeight: 800,
    color: "#ffffff",
  },
  rootBadge: {
    fontSize: "0.68rem",
    fontWeight: 800,
    padding: "2px 8px",
    borderRadius: "6px",
    background: "rgba(0, 240, 255, 0.15)",
    color: "#00f0ff",
    border: "1px solid rgba(0, 240, 255, 0.35)",
  },
  subtitle: {
    margin: "3px 0 0 0",
    fontSize: "0.82rem",
    color: "#94a3b8",
  },
  tabRow: {
    display: "flex",
    gap: "6px",
    background: "rgba(255, 255, 255, 0.04)",
    padding: "4px",
    borderRadius: "12px",
    border: "1px solid rgba(255, 255, 255, 0.08)",
  },
  tabBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 12px",
    borderRadius: "8px",
    background: "transparent",
    border: "none",
    color: "#94a3b8",
    fontSize: "0.8rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  tabBtnActive: {
    background: "rgba(0, 240, 255, 0.15)",
    color: "#ffffff",
    boxShadow: "0 0 10px rgba(0, 240, 255, 0.2)",
  },
  leaderboardSection: {},
  userGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "16px",
  },
  userAdminCard: {
    padding: "18px",
    borderRadius: "18px",
    background: "rgba(11, 15, 25, 0.8)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  userAdminCardActive: {
    borderColor: "rgba(0, 240, 255, 0.4)",
    boxShadow: "0 0 20px rgba(0, 240, 255, 0.15)",
  },
  userCardHeader: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  userAvatarWrap: {
    position: "relative",
    width: "44px",
    height: "44px",
    borderRadius: "12px",
    background: "rgba(255, 255, 255, 0.06)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  userAvatarEmoji: {
    fontSize: "1.5rem",
  },
  activeDot: {
    position: "absolute",
    bottom: "-2px",
    right: "-2px",
    width: "10px",
    height: "10px",
    borderRadius: "50%",
    backgroundColor: "#10b981",
  },
  userMainInfo: {
    flex: 1,
    minWidth: 0,
  },
  userNameRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  cardName: {
    margin: 0,
    fontSize: "1rem",
    fontWeight: 700,
    color: "#ffffff",
  },
  cardLevel: {
    fontSize: "0.68rem",
    fontWeight: 700,
    color: "#00f0ff",
  },
  cardTitle: {
    fontSize: "0.75rem",
    color: "#a855f7",
    fontWeight: 600,
  },
  rankNum: {
    fontSize: "1rem",
    fontWeight: 900,
    color: "#64748b",
  },
  cardBio: {
    margin: 0,
    fontSize: "0.78rem",
    color: "#94a3b8",
    lineHeight: 1.4,
  },
  metricRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    gap: "8px",
    background: "rgba(255, 255, 255, 0.03)",
    padding: "8px",
    borderRadius: "10px",
    textAlign: "center",
  },
  metricItem: {
    display: "flex",
    flexDirection: "column",
  },
  metricVal: {
    fontSize: "0.85rem",
    fontWeight: 700,
    color: "#ffffff",
  },
  metricLbl: {
    fontSize: "0.65rem",
    color: "#64748b",
  },
  switchUserBtn: {
    padding: "9px",
    borderRadius: "10px",
    background: "rgba(255, 255, 255, 0.06)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    color: "#e2e8f0",
    fontSize: "0.8rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  switchUserBtnActive: {
    background: "rgba(0, 240, 255, 0.15)",
    borderColor: "rgba(0, 240, 255, 0.4)",
    color: "#ffffff",
  },
  householdSection: {},
  statsSummaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "16px",
  },
  statBox: {
    padding: "18px",
    borderRadius: "16px",
    background: "rgba(11, 15, 25, 0.8)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
  },
  statBoxLabel: {
    display: "block",
    fontSize: "0.75rem",
    color: "#94a3b8",
    marginBottom: "6px",
  },
  statBoxValue: {
    display: "block",
    fontSize: "1.6rem",
    fontWeight: 800,
    letterSpacing: "-0.02em",
    marginBottom: "4px",
  },
  statBoxHint: {
    fontSize: "0.7rem",
    color: "#64748b",
  },
  auditSection: {},
  sectionSubtitle: {
    margin: "0 0 16px 0",
    fontSize: "1.05rem",
    color: "#ffffff",
  },
  emptyNotice: {
    padding: "30px",
    textAlign: "center",
    color: "#64748b",
    fontSize: "0.85rem",
  },
  auditList: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  auditCard: {
    padding: "14px",
    borderRadius: "12px",
    background: "rgba(11, 15, 25, 0.75)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
  },
  auditHeader: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "0.75rem",
    marginBottom: "6px",
  },
  auditType: {
    fontWeight: 700,
    color: "#00f0ff",
  },
  auditTime: {
    color: "#64748b",
  },
  auditSummary: {
    margin: "0 0 8px 0",
    fontSize: "0.85rem",
    color: "#e2e8f0",
  },
  auditFooter: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "0.72rem",
    color: "#94a3b8",
  },
  systemSection: {},
  systemCard: {
    padding: "20px",
    borderRadius: "16px",
    background: "rgba(11, 15, 25, 0.8)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
  },
  systemCardTitle: {
    margin: "0 0 6px 0",
    fontSize: "1.1rem",
    color: "#ffffff",
  },
  systemCardDesc: {
    margin: "0 0 16px 0",
    fontSize: "0.82rem",
    color: "#94a3b8",
    lineHeight: 1.4,
  },
  btnRow: {
    display: "flex",
    gap: "12px",
  },
  backupBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "10px 16px",
    borderRadius: "10px",
    background: "linear-gradient(135deg, #00b4d8 0%, #0077b6 100%)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    color: "#ffffff",
    fontSize: "0.85rem",
    fontWeight: 600,
    cursor: "pointer",
  },
  resetBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "10px 16px",
    borderRadius: "10px",
    background: "rgba(239, 68, 68, 0.15)",
    border: "1px solid rgba(239, 68, 68, 0.3)",
    color: "#fca5a5",
    fontSize: "0.85rem",
    fontWeight: 600,
    cursor: "pointer",
  },
};
