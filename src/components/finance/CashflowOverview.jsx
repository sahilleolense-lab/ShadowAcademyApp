import React from "react";
import { useApp } from "../../context/AppContext";
import { sound } from "../../utils/audio";
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  PieChart,
  ScanLine,
  Plus,
  Coins,
  ShieldCheck,
} from "lucide-react";

export default function CashflowOverview({ onOpenAddTx }) {
  const { finances, currentUser, setIsScannerOpen } = useApp();

  const userTransactions = finances.transactions.filter(
    (t) => t.userId === currentUser.id || t.userId === "sahil"
  );

  const totalBalance = finances.accounts
    .filter((a) => a.userId === currentUser.id || a.userId === "sahil")
    .reduce((sum, a) => sum + a.balance, 0);

  const monthlyIncome = userTransactions
    .filter((t) => t.type === "income" || t.amount > 0)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const monthlyExpense = userTransactions
    .filter((t) => t.type === "expense" || t.amount < 0)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const netSavings = monthlyIncome - monthlyExpense;
  const savingsRate = monthlyIncome > 0 ? Math.round((netSavings / monthlyIncome) * 100) : 0;

  return (
    <div style={styles.container}>
      <div style={styles.grid}>
        {/* Total Liquidity & Balance */}
        <div style={styles.statCard}>
          <div style={styles.iconRow}>
            <span style={styles.label}>Net Liquid Sovereign Balance</span>
            <div style={styles.iconBadgeGreen}>
              <Wallet size={18} color="#10b981" />
            </div>
          </div>
          <div style={styles.valueRow}>
            <span style={styles.mainValue}>${totalBalance.toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>
          </div>
          <span style={styles.subtext}>Aggregated across checking & liquid savings</span>
        </div>

        {/* Monthly Inflow */}
        <div style={styles.statCard}>
          <div style={styles.iconRow}>
            <span style={styles.label}>Monthly Inflow (Income)</span>
            <div style={styles.iconBadgeBlue}>
              <TrendingUp size={18} color="#00f0ff" />
            </div>
          </div>
          <div style={styles.valueRow}>
            <span style={{ ...styles.mainValue, color: "#00f0ff" }}>
              +${monthlyIncome.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </span>
          </div>
          <span style={styles.subtext}>Retainers, direct deposits & distributions</span>
        </div>

        {/* Monthly Outflow */}
        <div style={styles.statCard}>
          <div style={styles.iconRow}>
            <span style={styles.label}>Monthly Outflow (Spend)</span>
            <div style={styles.iconBadgeOrange}>
              <TrendingDown size={18} color="#f97316" />
            </div>
          </div>
          <div style={styles.valueRow}>
            <span style={{ ...styles.mainValue, color: "#f97316" }}>
              -${monthlyExpense.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </span>
          </div>
          <span style={styles.subtext}>Housing, food, utilities & investments</span>
        </div>

        {/* Savings Rate */}
        <div style={styles.statCard}>
          <div style={styles.iconRow}>
            <span style={styles.label}>Cosmic Savings Ratio</span>
            <div style={styles.iconBadgePurple}>
              <PieChart size={18} color="#a855f7" />
            </div>
          </div>
          <div style={styles.valueRow}>
            <span style={{ ...styles.mainValue, color: "#a855f7" }}>
              {Math.max(0, savingsRate)}%
            </span>
          </div>
          <span style={styles.subtext}>Capital preserved for wealth sovereignty</span>
        </div>
      </div>

      {/* Quick Action Bar for Finances */}
      <div style={styles.actionRow}>
        <div style={styles.actionNote}>
          <Coins size={16} color="#10b981" />
          <span>Financial Engine active. AI statement parsing & receipt scanning synchronized.</span>
        </div>
        <div style={styles.btnGroup}>
          <button
            style={styles.scanBtn}
            onClick={() => {
              sound.playLaserScan();
              setIsScannerOpen(true);
            }}
          >
            <ScanLine size={15} />
            <span>AI Statement / Bill Scan</span>
          </button>
          <button
            style={styles.addTxBtn}
            onClick={() => {
              sound.playClick();
              if (onOpenAddTx) onOpenAddTx();
            }}
          >
            <Plus size={15} />
            <span>Manual Transaction</span>
          </button>
        </div>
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
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
    gap: "16px",
    marginBottom: "20px",
  },
  statCard: {
    padding: "16px",
    borderRadius: "16px",
    background: "rgba(11, 15, 25, 0.75)",
    border: "1px solid rgba(255, 255, 255, 0.07)",
  },
  iconRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "10px",
  },
  label: {
    fontSize: "0.74rem",
    color: "#94a3b8",
    fontWeight: 600,
  },
  iconBadgeGreen: {
    width: "32px",
    height: "32px",
    borderRadius: "8px",
    background: "rgba(16, 185, 129, 0.15)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  iconBadgeBlue: {
    width: "32px",
    height: "32px",
    borderRadius: "8px",
    background: "rgba(0, 240, 255, 0.15)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  iconBadgeOrange: {
    width: "32px",
    height: "32px",
    borderRadius: "8px",
    background: "rgba(249, 115, 22, 0.15)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  iconBadgePurple: {
    width: "32px",
    height: "32px",
    borderRadius: "8px",
    background: "rgba(168, 85, 247, 0.15)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  valueRow: {
    marginBottom: "4px",
  },
  mainValue: {
    fontSize: "1.45rem",
    fontWeight: 800,
    color: "#ffffff",
    letterSpacing: "-0.02em",
  },
  subtext: {
    fontSize: "0.7rem",
    color: "#64748b",
  },
  actionRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderTop: "1px solid rgba(255, 255, 255, 0.06)",
    paddingTop: "16px",
    flexWrap: "wrap",
    gap: "12px",
  },
  actionNote: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "0.78rem",
    color: "#94a3b8",
  },
  btnGroup: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  scanBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 14px",
    borderRadius: "10px",
    background: "linear-gradient(135deg, rgba(124, 58, 237, 0.3), rgba(79, 70, 229, 0.3))",
    border: "1px solid rgba(168, 85, 247, 0.4)",
    color: "#ffffff",
    fontSize: "0.8rem",
    fontWeight: 600,
    cursor: "pointer",
  },
  addTxBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 14px",
    borderRadius: "10px",
    background: "rgba(255, 255, 255, 0.08)",
    border: "1px solid rgba(255, 255, 255, 0.15)",
    color: "#ffffff",
    fontSize: "0.8rem",
    fontWeight: 600,
    cursor: "pointer",
  },
};
