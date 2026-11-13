import React, { useState, useMemo } from "react";
import { useApp } from "../../context/AppContext";
import { sound } from "../../utils/audio";
import GloriaStatementImportModal from "./GloriaStatementImportModal";
import {
  FileText,
  CheckCircle2,
  AlertCircle,
  Upload,
  Search,
  Camera,
  ArrowDownLeft,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Receipt,
  Check,
  X,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";

export default function BankReconciliationLedger() {
  const {
    scopedFinances,
    reconcileTransaction,
    importBankStatementTransactions,
  } = useApp();

  const { transactions, reconciledCount, pendingReceiptCount } = scopedFinances;

  const [activeTab, setActiveTab] = useState("all"); // "all" | "reconciled" | "pending" | "income"
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTxForReceipt, setSelectedTxForReceipt] = useState(null);
  const [expandedTxId, setExpandedTxId] = useState(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isGloriaImportOpen, setIsGloriaImportOpen] = useState(false);

  // Filtered transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (activeTab === "reconciled" && tx.reconciliationStatus !== "reconciled") return false;
      if (activeTab === "pending" && tx.reconciliationStatus !== "pending_receipt") return false;
      if (activeTab === "income" && tx.type !== "income" && tx.amount <= 0) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchMerchant = tx.merchant.toLowerCase().includes(q);
        const matchCategory = tx.category.toLowerCase().includes(q);
        const matchNotes = (tx.notes || "").toLowerCase().includes(q);
        if (!matchMerchant && !matchCategory && !matchNotes) return false;
      }
      return true;
    });
  }, [transactions, activeTab, searchQuery]);

  const handleToggleExpand = (txId) => {
    sound.playClick();
    setExpandedTxId(expandedTxId === txId ? null : txId);
  };

  const handleQuickReconcile = (tx) => {
    sound.playClick();
    setSelectedTxForReceipt(tx);
  };

  const handleConfirmReconcile = (txId, receiptName, sampleLineItems = []) => {
    reconcileTransaction(txId, receiptName, sampleLineItems);
    setSelectedTxForReceipt(null);
  };

  // Sample statement import generator
  const handleImportSampleStatement = (bankName) => {
    sound.playClick();
    if (bankName === "chase") {
      importBankStatementTransactions(
        [
          {
            date: "2026-11-08",
            merchant: "Costco Wholesale #428",
            category: "Food & Groceries",
            amount: -142.80,
            userId: "sahil",
            notes: "Paper towels, Greek yogurt, bulk chicken breast, nuts",
            lineItems: [
              { name: "Kirkland Organic Eggs 24ct", price: 8.99 },
              { name: "Organic Chicken Breast 6-pack", price: 28.50 },
              { name: "Kirkland Paper Towels 12ct", price: 22.99 },
              { name: "Greek Yogurt 3-pack", price: 12.50 },
            ],
          },
          {
            date: "2026-11-07",
            merchant: "Google Cloud Platform",
            category: "Tech & AI",
            amount: -49.99,
            userId: "sahil",
            notes: "Gemini 2.0 API & Vertex AI developer instances",
          },
        ],
        "Chase_Checking_Statement_Nov08.pdf"
      );
    } else {
      importBankStatementTransactions(
        [
          {
            date: "2026-11-08",
            merchant: "Sprouts Farmers Market",
            category: "Food & Groceries",
            amount: -74.35,
            userId: "gloria",
            notes: "Organic avocados, dragonfruit, herbal tea blends",
            lineItems: [
              { name: "Hass Avocados (6-pack)", price: 6.99 },
              { name: "Organic Dragonfruit 2x", price: 9.50 },
              { name: "Herbal Chamomile Tea", price: 6.20 },
            ],
          },
          {
            date: "2026-11-07",
            merchant: "Equinox Sports Club",
            category: "Health & Fitness",
            amount: -160.00,
            userId: "gloria",
            notes: "Monthly executive sanctuary membership",
          },
        ],
        "CapitalOne_Statement_Nov08.pdf"
      );
    }
    setIsImportModalOpen(false);
  };

  return (
    <div style={styles.card}>
      {/* Header & Statement Dropzone Banner */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <div style={styles.iconOrb}>
            <FileText size={22} color="#10b981" />
          </div>
          <div>
            <div style={styles.titleLine}>
              <h3 style={styles.title}>Bank Statement & Receipt Reconciliation Network</h3>
              <span style={styles.liveTag}>LIVE AUDIT FEED</span>
            </div>
            <p style={styles.subtitle}>
              Cross-references uploaded bank statements against physical receipt photos to verify expenses and catalog pantry inventory
            </p>
          </div>
        </div>

        <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
          <button
            style={{
              ...styles.importBtn,
              background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
              border: "1px solid rgba(255, 255, 255, 0.25)",
              color: "#ffffff",
              boxShadow: "0 4px 15px rgba(16, 185, 129, 0.35)",
            }}
            onClick={() => {
              sound.playClick();
              setIsGloriaImportOpen(true);
            }}
            title="Upload bank statements with auto date recognition, owner identification and billing updates"
          >
            <ShieldCheck size={16} />
            <span>Upload Statements</span>
          </button>

          <button
            style={styles.importBtn}
            onClick={() => {
              sound.playClick();
              setIsImportModalOpen(true);
            }}
            title="Open general bank statement feeder"
          >
            <Upload size={15} />
            <span>All Statements Feed</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div style={styles.auditMetricsRow}>
        <div style={styles.auditMetric}>
          <span style={styles.auditLabel}>Scoped Transactions:</span>
          <span style={styles.auditVal}>{transactions.length}</span>
        </div>
        <div style={styles.auditMetric}>
          <span style={styles.auditLabel}>🟢 Reconciled with Receipts:</span>
          <span style={{ ...styles.auditVal, color: "#34d399" }}>{reconciledCount} verified</span>
        </div>
        <div style={styles.auditMetric}>
          <span style={styles.auditLabel}>🟡 Awaiting Receipt Photo:</span>
          <span style={{ ...styles.auditVal, color: "#f59e0b" }}>{pendingReceiptCount} pending audit</span>
        </div>
      </div>

      {/* Filter Tabs & Search Row */}
      <div style={styles.controlsRow}>
        <div style={styles.tabsList}>
          <button
            style={{
              ...styles.tabBtn,
              ...(activeTab === "all" ? styles.tabBtnActive : {}),
            }}
            onClick={() => {
              sound.playClick();
              setActiveTab("all");
            }}
          >
            All Ledger ({transactions.length})
          </button>
          <button
            style={{
              ...styles.tabBtn,
              ...(activeTab === "reconciled" ? styles.tabBtnActiveGreen : {}),
            }}
            onClick={() => {
              sound.playClick();
              setActiveTab("reconciled");
            }}
          >
            <CheckCircle2 size={13} color="#10b981" />
            <span>Reconciled ({reconciledCount})</span>
          </button>
          <button
            style={{
              ...styles.tabBtn,
              ...(activeTab === "pending" ? styles.tabBtnActiveAmber : {}),
            }}
            onClick={() => {
              sound.playClick();
              setActiveTab("pending");
            }}
          >
            <AlertCircle size={13} color="#f59e0b" />
            <span>Awaiting Receipt ({pendingReceiptCount})</span>
          </button>
          <button
            style={{
              ...styles.tabBtn,
              ...(activeTab === "income" ? styles.tabBtnActive : {}),
            }}
            onClick={() => {
              sound.playClick();
              setActiveTab("income");
            }}
          >
            Inflow & Deposits
          </button>
        </div>

        <div style={styles.searchWrap}>
          <Search size={14} color="#94a3b8" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search merchant, statement ref..."
            style={styles.searchInput}
          />
        </div>
      </div>

      {/* Transactions List */}
      <div style={styles.txList}>
        {filteredTransactions.map((tx) => {
          const isIncome = tx.amount > 0 || tx.type === "income";
          const isReconciled = tx.reconciliationStatus === "reconciled";
          const isPending = tx.reconciliationStatus === "pending_receipt";
          const isExpanded = expandedTxId === tx.id;
          const hasLineItems = tx.lineItems && tx.lineItems.length > 0;

          return (
            <div key={tx.id} className="tx-row-glow" style={styles.txRow}>
              <div style={styles.txMain}>
                <div style={styles.txLeft}>
                  <div style={isIncome ? styles.iconIncome : styles.iconExpense}>
                    {isIncome ? (
                      <ArrowDownLeft size={16} color="#10b981" />
                    ) : (
                      <ArrowUpRight size={16} color="#f43f5e" />
                    )}
                  </div>

                  <div>
                    <div style={styles.merchantRow}>
                      <span style={styles.merchantName}>{tx.merchant}</span>
                      <span style={styles.userTag}>@{tx.userId}</span>
                      {tx.statementRef && (
                        <span style={styles.statementTag}>{tx.statementRef}</span>
                      )}
                    </div>
                    <div style={styles.metaRow}>
                      <span style={styles.txDate}>{tx.date}</span>
                      <span>•</span>
                      <span style={styles.txCat}>{tx.category}</span>
                      {tx.notes && (
                        <>
                          <span>•</span>
                          <span style={styles.txNotes}>{tx.notes}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div style={styles.txRight}>
                  <span style={isIncome ? styles.amountIncome : styles.amountExpense}>
                    {isIncome ? "+" : "-"}${Math.abs(tx.amount).toFixed(2)}
                  </span>

                  {/* Status Badges & Quick Action */}
                  <div style={styles.statusGroup}>
                    {isReconciled && (
                      <span
                        style={styles.reconciledPill}
                        title={`Verified against ${tx.matchedReceiptName || "Receipt Photo"}`}
                      >
                        <CheckCircle2 size={12} color="#10b981" />
                        <span>Reconciled with Receipt</span>
                      </span>
                    )}

                    {isPending && (
                      <button
                        style={styles.matchReceiptBtn}
                        onClick={() => handleQuickReconcile(tx)}
                        title="Upload receipt photo to reconcile this statement entry"
                      >
                        <Camera size={12} />
                        <span>Match Receipt Photo</span>
                      </button>
                    )}

                    {isIncome && (
                      <span style={styles.clearedPill}>
                        <Check size={11} color="#00f0ff" />
                        <span>Verified Deposit</span>
                      </span>
                    )}

                    {tx.matchedBillTitle && (
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                          padding: "3px 8px",
                          borderRadius: "6px",
                          background: "rgba(16, 185, 129, 0.18)",
                          border: "1px solid rgba(16, 185, 129, 0.35)",
                          color: "#34d399",
                          fontSize: "11px",
                          fontWeight: 700,
                        }}
                        title={`Synchronized with recurring bill: ${tx.matchedBillTitle}`}
                      >
                        <CheckCircle2 size={11} color="#10b981" />
                        <span>Auto-Paid Bill: {tx.matchedBillTitle}</span>
                      </span>
                    )}

                    {tx.isRecurringCandidate && (
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                          padding: "3px 8px",
                          borderRadius: "6px",
                          background: "rgba(0, 240, 255, 0.12)",
                          border: "1px solid rgba(0, 240, 255, 0.3)",
                          color: "#00f0ff",
                          fontSize: "11px",
                          fontWeight: 700,
                        }}
                        title={`Identified Recurring Subscription (${tx.recurrenceInterval || "Monthly"})`}
                      >
                        <RefreshCw size={11} color="#00f0ff" />
                        <span>Recurring ({tx.recurrenceInterval || "Monthly"})</span>
                      </span>
                    )}

                    {hasLineItems && (
                      <button
                        style={styles.lineItemsToggle}
                        onClick={() => handleToggleExpand(tx.id)}
                      >
                        <span>{tx.lineItems.length} lines</span>
                        {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Expanded Itemized Line Items */}
              {isExpanded && hasLineItems && (
                <div style={styles.expandedDrawer}>
                  <div style={styles.drawerHeader}>
                    <Receipt size={13} color="#10b981" />
                    <span style={styles.drawerTitle}>
                      Parsed Receipt Line Items (Cataloged to Living Pantry):
                    </span>
                  </div>
                  <div style={styles.linesGrid}>
                    {tx.lineItems.map((li, idx) => (
                      <div key={idx} style={styles.lineItemRow}>
                        <span style={styles.lineName}>{li.name}</span>
                        <span style={styles.linePrice}>${li.price.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Modal: Match Receipt to Transaction */}
      {selectedTxForReceipt && (
        <div style={styles.modalBackdrop} onClick={() => setSelectedTxForReceipt(null)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <div style={styles.modalTitleWrap}>
                <Camera size={20} color="#10b981" />
                <div>
                  <h3 style={styles.modalTitle}>Reconcile Transaction with Receipt</h3>
                  <span style={styles.modalSub}>
                    Matching statement charge against physical receipt proof
                  </span>
                </div>
              </div>
              <button
                style={styles.modalCloseBtn}
                onClick={() => setSelectedTxForReceipt(null)}
              >
                <X size={16} />
              </button>
            </div>

            <div style={styles.matchContextBox}>
              <div style={styles.matchCtxRow}>
                <span style={styles.matchCtxLabel}>Bank Charge:</span>
                <span style={styles.matchCtxVal}>{selectedTxForReceipt.merchant}</span>
              </div>
              <div style={styles.matchCtxRow}>
                <span style={styles.matchCtxLabel}>Amount:</span>
                <span style={{ ...styles.matchCtxVal, color: "#f43f5e" }}>
                  ${Math.abs(selectedTxForReceipt.amount).toFixed(2)}
                </span>
              </div>
              <div style={styles.matchCtxRow}>
                <span style={styles.matchCtxLabel}>Date:</span>
                <span style={styles.matchCtxVal}>{selectedTxForReceipt.date}</span>
              </div>
            </div>

            <div style={styles.receiptProofSection}>
              <span style={styles.receiptPrompt}>Simulate Photo Capture or Select Receipt:</span>
              <div style={styles.sampleReceiptsGrid}>
                <button
                  type="button"
                  style={styles.sampleReceiptBtn}
                  onClick={() =>
                    handleConfirmReconcile(
                      selectedTxForReceipt.id,
                      `${selectedTxForReceipt.merchant} Register Receipt #8192`,
                      [
                        { name: "Kitchen Paper Towels 6ct", price: 14.99 },
                        { name: "Dishwashing Natural Soap", price: 8.50 },
                        { name: "Coffee Filter Cones", price: 5.20 },
                        { name: "Organic Cleaning Spray", price: 7.99 },
                      ]
                    )
                  }
                >
                  <Receipt size={16} color="#10b981" />
                  <div>
                    <strong>Match Store Receipt Photo</strong>
                    <p>Parses 4 item lines & catalogs to Environmental Pantry</p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Bank Statement Import Simulator */}
      {isImportModalOpen && (
        <div style={styles.modalBackdrop} onClick={() => setIsImportModalOpen(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <div style={styles.modalTitleWrap}>
                <Upload size={20} color="#00f0ff" />
                <div>
                  <h3 style={styles.modalTitle}>Import Bank Statement Feed</h3>
                  <span style={styles.modalSub}>
                    PDF, CSV or camera scan of bank statement
                  </span>
                </div>
              </div>
              <button
                style={styles.modalCloseBtn}
                onClick={() => setIsImportModalOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            <div style={styles.importPresetSection}>
              <span style={styles.receiptPrompt}>Choose Bank Statement to Ingest:</span>

              <button
                type="button"
                style={styles.importCardBtn}
                onClick={() => handleImportSampleStatement("chase")}
              >
                <div style={styles.bankBadgeChase}>CHASE</div>
                <div>
                  <strong style={styles.bankTitle}>Sahil's Chase Checking Statement</strong>
                  <p style={styles.bankSub}>
                    Ingests Costco Wholesale (-$142.80) & Google Cloud (-$49.99)
                  </p>
                </div>
              </button>

              <button
                type="button"
                style={styles.importCardBtn}
                onClick={() => {
                  sound.playClick();
                  setIsImportModalOpen(false);
                  setIsGloriaImportOpen(true);
                }}
              >
                <div style={styles.bankBadgeCapOne}>CAPITAL ONE</div>
                <div>
                  <strong style={styles.bankTitle}>Gloria's Capital One Statement (Full Audit)</strong>
                  <p style={styles.bankSub}>
                    Ingests full Nov 2026 statement, recognizes dates, updates Equinox & BCBS bills to PAID, identifies recurring subscriptions
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Gloria Sovereign Statement Ingestion */}
      <GloriaStatementImportModal
        isOpen={isGloriaImportOpen}
        onClose={() => setIsGloriaImportOpen(false)}
      />
    </div>
  );
}

const styles = {
  card: {
    background: "rgba(12, 18, 36, 0.68)",
    backdropFilter: "blur(28px) saturate(180%)",
    WebkitBackdropFilter: "blur(28px) saturate(180%)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    boxShadow: "0 16px 40px -10px rgba(0, 0, 0, 0.7), inset 0 1px 1px 0 rgba(255, 255, 255, 0.18)",
    borderRadius: "20px",
    padding: "24px",
    marginBottom: "24px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    flexWrap: "wrap",
    gap: "14px",
    marginBottom: "16px",
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  iconOrb: {
    width: "48px",
    height: "48px",
    borderRadius: "14px",
    background: "rgba(16, 185, 129, 0.15)",
    border: "1px solid rgba(16, 185, 129, 0.3)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  titleLine: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  title: {
    margin: 0,
    fontSize: "18px",
    fontWeight: "700",
    color: "#ffffff",
  },
  liveTag: {
    fontSize: "9px",
    fontWeight: "800",
    letterSpacing: "0.08em",
    background: "rgba(0, 240, 255, 0.15)",
    border: "1px solid rgba(0, 240, 255, 0.3)",
    color: "#00f0ff",
    padding: "2px 6px",
    borderRadius: "8px",
  },
  subtitle: {
    margin: "3px 0 0 0",
    fontSize: "12px",
    color: "#94a3b8",
  },
  importBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 16px",
    borderRadius: "12px",
    background: "rgba(0, 240, 255, 0.1)",
    border: "1px solid rgba(0, 240, 255, 0.3)",
    color: "#00f0ff",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
    transition: "all 0.15s ease",
  },
  auditMetricsRow: {
    display: "flex",
    gap: "12px",
    background: "rgba(3, 7, 18, 0.5)",
    border: "1px solid rgba(255, 255, 255, 0.05)",
    borderRadius: "12px",
    padding: "10px 16px",
    marginBottom: "16px",
    flexWrap: "wrap",
  },
  auditMetric: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "12px",
  },
  auditLabel: {
    color: "#94a3b8",
  },
  auditVal: {
    color: "#ffffff",
    fontWeight: "700",
  },
  controlsRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
    marginBottom: "16px",
  },
  tabsList: {
    display: "flex",
    gap: "6px",
    overflowX: "auto",
  },
  tabBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "6px 12px",
    borderRadius: "10px",
    background: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    color: "#cbd5e1",
    fontSize: "11px",
    fontWeight: "600",
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  tabBtnActive: {
    background: "rgba(255, 255, 255, 0.12)",
    borderColor: "rgba(255, 255, 255, 0.25)",
    color: "#ffffff",
  },
  tabBtnActiveGreen: {
    background: "rgba(16, 185, 129, 0.15)",
    borderColor: "rgba(16, 185, 129, 0.4)",
    color: "#34d399",
  },
  tabBtnActiveAmber: {
    background: "rgba(245, 158, 11, 0.15)",
    borderColor: "rgba(245, 158, 11, 0.4)",
    color: "#fef08a",
  },
  searchWrap: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "rgba(3, 7, 18, 0.6)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "10px",
    padding: "6px 12px",
    minWidth: "220px",
  },
  searchInput: {
    background: "transparent",
    border: "none",
    color: "#ffffff",
    fontSize: "11px",
    outline: "none",
    width: "100%",
  },
  txList: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  txRow: {
    background: "rgba(3, 7, 18, 0.4)",
    border: "1px solid rgba(255, 255, 255, 0.06)",
    borderRadius: "14px",
    padding: "12px 16px",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    transition: "all 0.15s ease",
  },
  txMain: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
  },
  txLeft: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  iconIncome: {
    width: "36px",
    height: "36px",
    borderRadius: "10px",
    background: "rgba(16, 185, 129, 0.15)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  iconExpense: {
    width: "36px",
    height: "36px",
    borderRadius: "10px",
    background: "rgba(244, 63, 94, 0.12)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  merchantRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  merchantName: {
    fontSize: "14px",
    fontWeight: "700",
    color: "#ffffff",
  },
  userTag: {
    fontSize: "10px",
    fontWeight: "600",
    color: "#94a3b8",
    background: "rgba(255, 255, 255, 0.05)",
    padding: "1px 6px",
    borderRadius: "6px",
  },
  statementTag: {
    fontSize: "10px",
    color: "#00f0ff",
    background: "rgba(0, 240, 255, 0.08)",
    padding: "1px 6px",
    borderRadius: "6px",
  },
  metaRow: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "11px",
    color: "#64748b",
    marginTop: "2px",
  },
  txDate: {
    color: "#94a3b8",
  },
  txCat: {
    color: "#cbd5e1",
  },
  txNotes: {
    color: "#94a3b8",
    fontStyle: "italic",
  },
  txRight: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: "4px",
  },
  amountIncome: {
    fontSize: "16px",
    fontWeight: "800",
    color: "#10b981",
  },
  amountExpense: {
    fontSize: "16px",
    fontWeight: "800",
    color: "#ffffff",
  },
  statusGroup: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  reconciledPill: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    fontSize: "10px",
    fontWeight: "700",
    color: "#34d399",
    background: "rgba(16, 185, 129, 0.12)",
    border: "1px solid rgba(16, 185, 129, 0.3)",
    padding: "2px 8px",
    borderRadius: "10px",
  },
  matchReceiptBtn: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    fontSize: "10px",
    fontWeight: "700",
    color: "#fef08a",
    background: "rgba(245, 158, 11, 0.15)",
    border: "1px solid rgba(245, 158, 11, 0.35)",
    padding: "3px 8px",
    borderRadius: "10px",
    cursor: "pointer",
  },
  clearedPill: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    fontSize: "10px",
    fontWeight: "600",
    color: "#00f0ff",
    background: "rgba(0, 240, 255, 0.08)",
    padding: "2px 8px",
    borderRadius: "10px",
  },
  lineItemsToggle: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    background: "transparent",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "8px",
    padding: "2px 6px",
    color: "#94a3b8",
    fontSize: "10px",
    cursor: "pointer",
  },
  expandedDrawer: {
    background: "rgba(16, 185, 129, 0.06)",
    border: "1px solid rgba(16, 185, 129, 0.2)",
    borderRadius: "10px",
    padding: "10px 14px",
  },
  drawerHeader: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "11px",
    fontWeight: "700",
    color: "#34d399",
    marginBottom: "6px",
  },
  linesGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
    gap: "6px",
  },
  lineItemRow: {
    display: "flex",
    justifyContent: "space-between",
    background: "rgba(3, 7, 18, 0.5)",
    padding: "4px 8px",
    borderRadius: "6px",
    fontSize: "11px",
  },
  lineName: {
    color: "#ffffff",
  },
  linePrice: {
    color: "#94a3b8",
    fontWeight: "600",
  },
  modalBackdrop: {
    position: "fixed",
    inset: 0,
    backgroundColor: "rgba(3, 7, 18, 0.8)",
    backdropFilter: "blur(8px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
    padding: "20px",
  },
  modal: {
    width: "100%",
    maxWidth: "480px",
    background: "rgba(15, 23, 42, 0.95)",
    border: "1px solid rgba(16, 185, 129, 0.3)",
    borderRadius: "24px",
    padding: "24px",
    color: "#ffffff",
  },
  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
  },
  modalTitleWrap: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  modalTitle: {
    margin: 0,
    fontSize: "17px",
    fontWeight: "700",
  },
  modalSub: {
    fontSize: "11px",
    color: "#94a3b8",
  },
  modalCloseBtn: {
    background: "transparent",
    border: "none",
    color: "#94a3b8",
    cursor: "pointer",
  },
  matchContextBox: {
    background: "rgba(3, 7, 18, 0.6)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "12px",
    padding: "12px 14px",
    marginBottom: "16px",
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  matchCtxRow: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "12px",
  },
  matchCtxLabel: {
    color: "#94a3b8",
  },
  matchCtxVal: {
    fontWeight: "700",
    color: "#ffffff",
  },
  receiptProofSection: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  receiptPrompt: {
    fontSize: "12px",
    fontWeight: "600",
    color: "#cbd5e1",
  },
  sampleReceiptsGrid: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  sampleReceiptBtn: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px 16px",
    borderRadius: "12px",
    background: "rgba(16, 185, 129, 0.1)",
    border: "1px solid rgba(16, 185, 129, 0.3)",
    color: "#ffffff",
    cursor: "pointer",
    textAlign: "left",
  },
  importPresetSection: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  importCardBtn: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    padding: "14px 16px",
    borderRadius: "14px",
    background: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    color: "#ffffff",
    cursor: "pointer",
    textAlign: "left",
  },
  bankBadgeChase: {
    background: "#1e3a8a",
    color: "#ffffff",
    fontSize: "10px",
    fontWeight: "800",
    padding: "6px 10px",
    borderRadius: "8px",
  },
  bankBadgeCapOne: {
    background: "#b91c1c",
    color: "#ffffff",
    fontSize: "10px",
    fontWeight: "800",
    padding: "6px 10px",
    borderRadius: "8px",
  },
  bankTitle: {
    fontSize: "13px",
  },
  bankSub: {
    margin: "2px 0 0 0",
    fontSize: "11px",
    color: "#94a3b8",
  },
};
