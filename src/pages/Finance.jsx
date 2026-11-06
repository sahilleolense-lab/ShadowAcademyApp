import React, { useState } from "react";
import CashflowOverview from "../components/finance/CashflowOverview";
import BillsTracker from "../components/finance/BillsTracker";
import BudgetsList from "../components/finance/BudgetsList";
import TransactionLedger from "../components/finance/TransactionLedger";
import AddTransactionModal from "../components/finance/AddTransactionModal";
import AddQuestModal from "../components/common/AddQuestModal";
import { useApp } from "../context/AppContext";
import { Coins, Sparkles, Plus } from "lucide-react";

export default function Finance() {
  const [isAddTxOpen, setIsAddTxOpen] = useState(false);
  const [isAddQuestOpen, setIsAddQuestOpen] = useState(false);
  const { currentUser } = useApp();

  return (
    <div style={styles.page}>
      {/* Finance Header Banner */}
      <div style={styles.banner}>
        <div style={styles.bannerLeft}>
          <div style={styles.iconCircle}>
            <Coins size={24} color="#10b981" />
          </div>
          <div>
            <div style={styles.titleRow}>
              <h1 style={styles.title}>Financial Energy Command</h1>
              <span style={styles.badge}>HEART CHAKRA (ANAHATA)</span>
            </div>
            <p style={styles.subtitle}>
              Sovereign wealth management, AI bank statement auditing, automated bills, and budget mastery for {currentUser.name}
            </p>
          </div>
        </div>

        <button style={styles.addQuestBtn} onClick={() => setIsAddQuestOpen(true)}>
          <Plus size={16} />
          <span>New Finance Quest</span>
        </button>
      </div>

      <CashflowOverview onOpenAddTx={() => setIsAddTxOpen(true)} />
      <BillsTracker />
      <BudgetsList />
      <TransactionLedger />

      <AddTransactionModal
        isOpen={isAddTxOpen}
        onClose={() => setIsAddTxOpen(false)}
      />

      <AddQuestModal
        isOpen={isAddQuestOpen}
        onClose={() => setIsAddQuestOpen(false)}
        defaultSphereId="finance"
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
    background: "radial-gradient(circle at top right, rgba(16, 185, 129, 0.15) 0%, rgba(15, 23, 42, 0.8) 100%)",
    border: "1px solid rgba(16, 185, 129, 0.25)",
    boxShadow: "0 15px 35px -10px rgba(0, 0, 0, 0.6), 0 0 30px rgba(16, 185, 129, 0.1)",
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
    background: "rgba(16, 185, 129, 0.15)",
    border: "1px solid rgba(16, 185, 129, 0.35)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 0 20px rgba(16, 185, 129, 0.25)",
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
    background: "rgba(16, 185, 129, 0.2)",
    color: "#34d399",
    border: "1px solid rgba(16, 185, 129, 0.4)",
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
    background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    color: "#ffffff",
    fontWeight: 700,
    fontSize: "0.85rem",
    cursor: "pointer",
    boxShadow: "0 4px 15px rgba(16, 185, 129, 0.35)",
  },
};
