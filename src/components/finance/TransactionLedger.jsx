import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { sound } from "../../utils/audio";
import {
  Search,
  Filter,
  ArrowUpRight,
  ArrowDownLeft,
  ScanLine,
  Mic,
  Calendar,
  Tag,
} from "lucide-react";

export default function TransactionLedger() {
  const { finances, currentUser } = useApp();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all"); // 'all' | 'expense' | 'income' | 'scanned'

  const userTransactions = finances.transactions.filter(
    (t) => t.userId === currentUser.id || t.userId === "sahil"
  );

  const filtered = userTransactions.filter((tx) => {
    const matchesSearch =
      tx.merchant.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (tx.notes && tx.notes.toLowerCase().includes(searchTerm.toLowerCase()));

    if (!matchesSearch) return false;

    if (filterType === "expense") return tx.type === "expense" || tx.amount < 0;
    if (filterType === "income") return tx.type === "income" || tx.amount > 0;
    if (filterType === "scanned") return !!tx.scannedFrom;
    return true;
  });

  return (
    <div style={styles.container}>
      {/* Header and Search */}
      <div style={styles.header}>
        <div>
          <h3 style={styles.title}>Unified Transaction Ledger</h3>
          <p style={styles.subtitle}>Real-time ledger synced with AI document scans and voice logs</p>
        </div>

        <div style={styles.controlsRow}>
          {/* Search bar */}
          <div style={styles.searchBox}>
            <Search size={15} color="#94a3b8" />
            <input
              type="text"
              placeholder="Search merchant, notes, or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={styles.searchInput}
            />
          </div>

          {/* Filter Pills */}
          <div style={styles.filterPills}>
            {[
              { id: "all", label: "All" },
              { id: "expense", label: "Expenses" },
              { id: "income", label: "Income" },
              { id: "scanned", label: "AI Scans" },
            ].map((f) => (
              <button
                key={f.id}
                style={{
                  ...styles.filterBtn,
                  ...(filterType === f.id ? styles.filterBtnActive : {}),
                }}
                onClick={() => {
                  setFilterType(f.id);
                  sound.playClick();
                }}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Ledger Table / List */}
      <div style={styles.ledgerList}>
        {filtered.length === 0 ? (
          <div style={styles.emptyNotice}>No transactions found matching criteria.</div>
        ) : (
          filtered.map((tx) => {
            const isExpense = tx.type === "expense" || tx.amount < 0;
            const absAmount = Math.abs(tx.amount).toFixed(2);

            return (
              <div key={tx.id} style={styles.txRow}>
                {/* Icon */}
                <div
                  style={{
                    ...styles.txIcon,
                    background: isExpense ? "rgba(249, 115, 22, 0.12)" : "rgba(16, 185, 129, 0.12)",
                  }}
                >
                  {isExpense ? (
                    <ArrowDownLeft size={16} color="#f97316" />
                  ) : (
                    <ArrowUpRight size={16} color="#10b981" />
                  )}
                </div>

                {/* Details */}
                <div style={styles.txMain}>
                  <div style={styles.merchantRow}>
                    <span style={styles.merchant}>{tx.merchant}</span>
                    {tx.scannedFrom && (
                      <span style={styles.scannedBadge}>
                        <ScanLine size={10} /> AI {tx.scannedFrom}
                      </span>
                    )}
                  </div>
                  <div style={styles.metaRow}>
                    <span style={styles.categoryPill}>{tx.category}</span>
                    <span style={styles.dateText}>{tx.date}</span>
                    {tx.notes && <span style={styles.notesText}>• {tx.notes}</span>}
                  </div>
                </div>

                {/* Amount */}
                <div style={styles.amountWrap}>
                  <span
                    style={{
                      ...styles.amountText,
                      color: isExpense ? "#f1f5f9" : "#10b981",
                    }}
                  >
                    {isExpense ? `-$${absAmount}` : `+$${absAmount}`}
                  </span>
                </div>
              </div>
            );
          })
        )}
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
  },
  header: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
    marginBottom: "20px",
    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
    paddingBottom: "16px",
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
  controlsRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
  },
  searchBox: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "rgba(11, 15, 25, 0.8)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    borderRadius: "10px",
    padding: "8px 12px",
    flex: "1 1 240px",
  },
  searchInput: {
    background: "transparent",
    border: "none",
    outline: "none",
    color: "#ffffff",
    fontSize: "0.82rem",
    width: "100%",
  },
  filterPills: {
    display: "flex",
    gap: "6px",
  },
  filterBtn: {
    background: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    color: "#94a3b8",
    padding: "6px 12px",
    borderRadius: "8px",
    fontSize: "0.78rem",
    fontWeight: 600,
    cursor: "pointer",
  },
  filterBtnActive: {
    background: "rgba(255, 255, 255, 0.12)",
    borderColor: "rgba(255, 255, 255, 0.25)",
    color: "#ffffff",
  },
  ledgerList: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  emptyNotice: {
    padding: "24px",
    textAlign: "center",
    color: "#64748b",
    fontSize: "0.85rem",
  },
  txRow: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    padding: "12px 16px",
    borderRadius: "14px",
    background: "rgba(11, 15, 25, 0.75)",
    border: "1px solid rgba(255, 255, 255, 0.06)",
    transition: "all 0.2s ease",
  },
  txIcon: {
    width: "36px",
    height: "36px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  txMain: {
    flex: 1,
    minWidth: 0,
  },
  merchantRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "3px",
  },
  merchant: {
    fontSize: "0.92rem",
    fontWeight: 600,
    color: "#f8fafc",
  },
  scannedBadge: {
    fontSize: "0.68rem",
    fontWeight: 700,
    color: "#00f0ff",
    background: "rgba(0, 240, 255, 0.1)",
    padding: "2px 6px",
    borderRadius: "4px",
    display: "inline-flex",
    alignItems: "center",
    gap: "3px",
  },
  metaRow: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "8px",
    fontSize: "0.72rem",
    color: "#94a3b8",
  },
  categoryPill: {
    color: "#cbd5e1",
    background: "rgba(255, 255, 255, 0.05)",
    padding: "1px 6px",
    borderRadius: "4px",
  },
  dateText: {
    color: "#64748b",
  },
  notesText: {
    color: "#94a3b8",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  amountWrap: {
    flexShrink: 0,
  },
  amountText: {
    fontSize: "1rem",
    fontWeight: 800,
  },
};
