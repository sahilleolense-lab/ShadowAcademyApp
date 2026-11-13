import React, { useState } from "react";
import FinanceScopeSelector from "../components/finance/FinanceScopeSelector";
import JointTreasuryHero from "../components/finance/JointTreasuryHero";
import BillsTracker from "../components/finance/BillsTracker";
import BudgetsList from "../components/finance/BudgetsList";
import BankReconciliationLedger from "../components/finance/BankReconciliationLedger";
import AddTransactionModal from "../components/finance/AddTransactionModal";
import AddQuestModal from "../components/common/AddQuestModal";
import GloriaStatementImportModal from "../components/finance/GloriaStatementImportModal";
import { Coins, Plus, ShieldCheck } from "lucide-react";

export default function Finance() {
  const [isAddTxOpen, setIsAddTxOpen] = useState(false);
  const [isAddQuestOpen, setIsAddQuestOpen] = useState(false);
  const [isGloriaImportOpen, setIsGloriaImportOpen] = useState(false);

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
              Joint household treasury & individual sovereign ledgers for Sahil & Gloria • Statement reconciliation & live cashflow
            </p>
          </div>
        </div>

        <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
          <button
            style={{
              ...styles.addQuestBtn,
              background: "rgba(16, 185, 129, 0.15)",
              border: "1px solid rgba(16, 185, 129, 0.35)",
              color: "#34d399",
              boxShadow: "none",
            }}
            onClick={() => setIsGloriaImportOpen(true)}
            title="Upload bank statements with auto account-holder recognition & billing sync"
          >
            <ShieldCheck size={16} />
            <span>Upload Statements</span>
          </button>

          <button style={styles.addQuestBtn} onClick={() => setIsAddQuestOpen(true)}>
            <Plus size={16} />
            <span>New Finance Quest</span>
          </button>
        </div>
      </div>

      {/* Scope Selector: Joint Treasury | Sahil | Gloria | Evelyn | Charlee */}
      <FinanceScopeSelector />

      {/* Hero: Combined or Scoped Cashflow, Net Worth & Emergency Runway */}
      <JointTreasuryHero onOpenAddTx={() => setIsAddTxOpen(true)} />

      {/* Bills Tracker with Payer Attributes & Split Ratios */}
      <BillsTracker />

      {/* Category Spending Disciplines */}
      <BudgetsList />

      {/* Bank Statement Ingestion & Receipt Reconciliation Network */}
      <BankReconciliationLedger />

      <AddTransactionModal
        isOpen={isAddTxOpen}
        onClose={() => setIsAddTxOpen(false)}
      />

      <AddQuestModal
        isOpen={isAddQuestOpen}
        onClose={() => setIsAddQuestOpen(false)}
        defaultSphereId="finance"
      />

      <GloriaStatementImportModal
        isOpen={isGloriaImportOpen}
        onClose={() => setIsGloriaImportOpen(false)}
      />
    </div>
  );
}

const styles = {
  page: {
    maxWidth: "1380px",
    margin: "0 auto",
  },
  banner: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "24px 28px",
    borderRadius: "24px",
    background: "radial-gradient(circle at top right, rgba(16, 185, 129, 0.22) 0%, rgba(12, 18, 36, 0.65) 100%)",
    backdropFilter: "blur(28px) saturate(180%)",
    WebkitBackdropFilter: "blur(28px) saturate(180%)",
    border: "1px solid rgba(16, 185, 129, 0.45)",
    boxShadow: "0 18px 45px -10px rgba(0, 0, 0, 0.7), 0 0 35px rgba(16, 185, 129, 0.25), inset 0 1px 1px 0 rgba(255, 255, 255, 0.2)",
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
