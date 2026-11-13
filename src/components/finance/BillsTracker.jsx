import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { sound } from "../../utils/audio";
import GloriaStatementImportModal from "./GloriaStatementImportModal";
import {
  Calendar,
  CheckCircle2,
  ArrowRight,
  ScanLine,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

export default function BillsTracker() {
  const { scopedFinances, payBill, setIsScannerOpen } = useApp();
  const [isGloriaImportOpen, setIsGloriaImportOpen] = useState(false);

  const userBills = scopedFinances.bills;

  const unpaidTotal = userBills
    .filter((b) => b.status !== "paid")
    .reduce((sum, b) => sum + b.amount, 0);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <div style={styles.titleRow}>
            <h3 style={styles.title}>Recurring Bills & Subscriptions</h3>
            <span style={styles.upcomingBadge}>
              ${unpaidTotal.toFixed(2)} Pending
            </span>
          </div>
          <p style={styles.subtitle}>
            Zero missed payments. Automated reminders and one-click financial clearing
          </p>
        </div>

        <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
          <button
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "10px 16px",
              borderRadius: "12px",
              background: "rgba(16, 185, 129, 0.15)",
              border: "1px solid rgba(16, 185, 129, 0.35)",
              color: "#34d399",
              fontWeight: 700,
              fontSize: "0.82rem",
              cursor: "pointer",
            }}
            onClick={() => {
              sound.playClick();
              setIsGloriaImportOpen(true);
            }}
            title="Import bank statements to auto-update bills & discover recurring subscriptions"
          >
            <ShieldCheck size={14} />
            <span>Reconcile with Statements</span>
          </button>

          <button
            style={styles.scanBillBtn}
            onClick={() => {
              sound.playLaserScan();
              setIsScannerOpen(true);
            }}
            title="Scan a physical or digital bill with AI"
          >
            <ScanLine size={14} />
            <span>Scan Bill with AI</span>
          </button>
        </div>
      </div>

      <div style={styles.billGrid}>
        {userBills.map((bill) => {
          const isPaid = bill.status === "paid";
          const isOverdue = bill.status === "overdue";

          return (
            <div
              key={bill.id}
              className="bill-card-glow"
              style={{
                ...styles.billCard,
                ...(isPaid ? styles.billCardPaid : {}),
                ...(isOverdue ? styles.billCardOverdue : {}),
              }}
            >
              <div style={styles.cardTop}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px", flexWrap: "wrap" }}>
                    <span style={styles.billCategory}>{bill.category}</span>
                    <span style={{
                      fontSize: "10px",
                      fontWeight: "700",
                      padding: "2px 6px",
                      borderRadius: "6px",
                      background: bill.payer === "joint" ? "rgba(16, 185, 129, 0.15)" : "rgba(255, 255, 255, 0.08)",
                      color: bill.payer === "joint" ? "#34d399" : "#cbd5e1",
                    }}>
                      {bill.payer === "joint" ? "🏛️ Joint Shared" : `@${bill.payer || bill.userId}`}
                    </span>
                    {bill.isAutoDetectedRecurring && (
                      <span style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "3px",
                        fontSize: "9px",
                        fontWeight: "700",
                        padding: "2px 5px",
                        borderRadius: "5px",
                        background: "rgba(0, 240, 255, 0.15)",
                        color: "#00f0ff",
                        border: "1px solid rgba(0, 240, 255, 0.3)",
                      }}>
                        <Sparkles size={9} />
                        <span>Recurring Identified</span>
                      </span>
                    )}
                  </div>
                  <h4 style={styles.billTitle}>{bill.title}</h4>
                  <span style={styles.providerName}>{bill.provider}</span>
                  {bill.split && (
                    <div style={{ fontSize: "11px", color: "#94a3b8", marginTop: "2px", fontStyle: "italic" }}>
                      {bill.split}
                    </div>
                  )}
                </div>
                <div style={styles.amountCol}>
                  <span style={styles.amount}>${bill.amount.toFixed(2)}</span>
                  <span style={styles.autoPayText}>
                    {bill.autoPay ? "⚡ Auto-Draft" : "Manual Pay"}
                  </span>
                </div>
              </div>

              <div style={styles.cardBottom}>
                <div style={styles.dateRow}>
                  <Calendar size={13} color="#94a3b8" />
                  <span style={styles.dateText}>Due: {bill.dueDate}</span>
                </div>

                {isPaid ? (
                  <div style={styles.paidPill}>
                    <CheckCircle2 size={13} />
                    <span>{bill.lastPaidDate ? `Paid (${bill.lastPaidDate})` : "Paid"}</span>
                  </div>
                ) : (
                  <button
                    style={styles.payBtn}
                    onClick={() => payBill(bill.id)}
                    title="Pay bill and record cleared transaction"
                  >
                    <span>Pay Now</span>
                    <ArrowRight size={13} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <GloriaStatementImportModal
        isOpen={isGloriaImportOpen}
        onClose={() => setIsGloriaImportOpen(false)}
      />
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
    boxShadow: "0 16px 40px -10px rgba(0, 0, 0, 0.7), inset 0 1px 1px 0 rgba(255, 255, 255, 0.18)",
    padding: "24px",
    marginBottom: "24px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
    paddingBottom: "16px",
    flexWrap: "wrap",
    gap: "12px",
  },
  titleRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  title: {
    margin: 0,
    fontSize: "1.15rem",
    fontWeight: 700,
    color: "#ffffff",
  },
  upcomingBadge: {
    fontSize: "0.75rem",
    fontWeight: 700,
    color: "#f59e0b",
    background: "rgba(245, 158, 11, 0.15)",
    border: "1px solid rgba(245, 158, 11, 0.3)",
    padding: "2px 8px",
    borderRadius: "9999px",
  },
  subtitle: {
    margin: "3px 0 0 0",
    fontSize: "0.78rem",
    color: "#94a3b8",
  },
  scanBillBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 14px",
    borderRadius: "10px",
    background: "linear-gradient(135deg, rgba(0, 240, 255, 0.2), rgba(124, 58, 237, 0.2))",
    border: "1px solid rgba(0, 240, 255, 0.35)",
    color: "#ffffff",
    fontSize: "0.8rem",
    fontWeight: 600,
    cursor: "pointer",
  },
  billGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "14px",
  },
  billCard: {
    padding: "16px",
    borderRadius: "16px",
    background: "rgba(11, 15, 25, 0.75)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    gap: "14px",
    transition: "all 0.2s ease",
  },
  billCardPaid: {
    opacity: 0.6,
    background: "rgba(11, 15, 25, 0.4)",
  },
  billCardOverdue: {
    borderColor: "rgba(239, 68, 68, 0.4)",
  },
  cardTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  billCategory: {
    display: "inline-block",
    fontSize: "0.68rem",
    fontWeight: 700,
    color: "#00f0ff",
    textTransform: "uppercase",
    letterSpacing: "0.04em",
    marginBottom: "3px",
  },
  billTitle: {
    margin: "0 0 2px 0",
    fontSize: "0.95rem",
    fontWeight: 600,
    color: "#f8fafc",
  },
  providerName: {
    fontSize: "0.75rem",
    color: "#64748b",
  },
  amountCol: {
    textAlign: "right",
  },
  amount: {
    display: "block",
    fontSize: "1.1rem",
    fontWeight: 800,
    color: "#ffffff",
  },
  autoPayText: {
    fontSize: "0.65rem",
    color: "#94a3b8",
  },
  cardBottom: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderTop: "1px solid rgba(255, 255, 255, 0.05)",
    paddingTop: "10px",
  },
  dateRow: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
  },
  dateText: {
    fontSize: "0.75rem",
    color: "#94a3b8",
  },
  paidPill: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    fontSize: "0.75rem",
    fontWeight: 700,
    color: "#10b981",
    background: "rgba(16, 185, 129, 0.12)",
    padding: "3px 8px",
    borderRadius: "6px",
  },
  payBtn: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    padding: "5px 10px",
    borderRadius: "8px",
    background: "rgba(16, 185, 129, 0.15)",
    border: "1px solid rgba(16, 185, 129, 0.35)",
    color: "#34d399",
    fontSize: "0.75rem",
    fontWeight: 700,
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
};
