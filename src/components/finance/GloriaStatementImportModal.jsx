import React, { useState, useMemo } from "react";
import { useApp } from "../../context/AppContext";
import { sound } from "../../utils/audio";
import {
  processGloriaBankStatement,
  parseCustomStatementText,
  parseStatementFileAsync,
  parseMultipleStatementFilesAsync,
  detectStatementOwner,
  SAHIL_CHASE_STATEMENT_DATA,
  GLORIA_CHASE_AUG2026_DATA,
  GLORIA_CHASE_SEP2026_DATA,
  GLORIA_CHASE_OCT2026_DATA,
  GLORIA_CAPITAL_ONE_STATEMENT_DATA,
  GLORIA_ALLY_STATEMENT_DATA,
  STATEMENT_CATEGORIES,
} from "../../services/statementParserService";
import {
  X,
  Upload,
  CheckCircle2,
  Calendar,
  Sparkles,
  ShieldCheck,
  RefreshCw,
  FileText,
  Layers,
  Coins,
  PlusCircle,
  FileSpreadsheet,
  Paperclip,
  Check,
  Trash2,
  FolderOpen,
  UserCheck,
  ArrowRight,
} from "lucide-react";

export default function GloriaStatementImportModal({ isOpen, onClose }) {
  const {
    finances,
    currentUser,
    activeUserId,
    importStatementsExecution,
    setFinanceScope,
  } = useApp();

  // Mode: "upload" | "sahil_chase" | "gloria_capitalone" | "gloria_ally" | "paste"
  const [selectedPreset, setSelectedPreset] = useState("upload");
  const [pastedText, setPastedText] = useState("");

  // Multi-statement queue: array of { file, fileName, fileSize, parsedData, detectedOwner, userId }
  const [queuedStatements, setQueuedStatements] = useState([]);
  const [activeStatementTab, setActiveStatementTab] = useState("all"); // "all" or fileName
  const [isReadingFiles, setIsReadingFiles] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [syncBillsEnabled, setSyncBillsEnabled] = useState(true);
  const [selectedRecurringToAdd, setSelectedRecurringToAdd] = useState({});
  const [categoryOverrides, setCategoryOverrides] = useState({});
  const [isSuccessView, setIsSuccessView] = useState(false);
  const [importResults, setImportResults] = useState(null);

  // Compute parsed data for single preset views (Sahil, Gloria Chase Aug/Sep, Capital One, Paste)
  const presetParsedData = useMemo(() => {
    if (selectedPreset === "gloria_chase_aug") {
      return processGloriaBankStatement(GLORIA_CHASE_AUG2026_DATA, finances.bills);
    }
    if (selectedPreset === "gloria_chase_sep") {
      return processGloriaBankStatement(GLORIA_CHASE_SEP2026_DATA, finances.bills);
    }
    if (selectedPreset === "gloria_chase_oct") {
      return processGloriaBankStatement(GLORIA_CHASE_OCT2026_DATA, finances.bills);
    }
    if (selectedPreset === "sahil_chase") {
      return processGloriaBankStatement(SAHIL_CHASE_STATEMENT_DATA, finances.bills);
    }
    if (selectedPreset === "gloria_capitalone") {
      return processGloriaBankStatement(GLORIA_CAPITAL_ONE_STATEMENT_DATA, finances.bills);
    }
    if (selectedPreset === "gloria_ally") {
      return processGloriaBankStatement(GLORIA_ALLY_STATEMENT_DATA, finances.bills);
    }
    if (selectedPreset === "paste" && pastedText.trim()) {
      return parseCustomStatementText(pastedText, finances.bills, activeUserId);
    }
    // Default fallback preset based on who is logged in
    return processGloriaBankStatement(
      activeUserId === "gloria" ? GLORIA_CHASE_SEP2026_DATA : SAHIL_CHASE_STATEMENT_DATA,
      finances.bills
    );
  }, [selectedPreset, pastedText, finances.bills, activeUserId]);

  // Process multiple attached files from Mac Downloads
  const handleAttachFiles = async (files) => {
    if (!files || files.length === 0) return;

    sound.playLaserScan();
    setIsReadingFiles(true);

    try {
      const parsedList = await parseMultipleStatementFilesAsync(files, finances.bills, activeUserId);

      if (parsedList && parsedList.length > 0) {
        setQueuedStatements((prev) => {
          // Deduplicate by file name
          const existingNames = new Set(prev.map((s) => s.fileName));
          const newEntries = parsedList.filter((s) => !existingNames.has(s.fileName));
          return [...prev, ...newEntries];
        });

        // Initialize recurring bills to add
        parsedList.forEach((stmt) => {
          (stmt.parsedData?.newlyIdentifiedRecurringBills || []).forEach((nb) => {
            setSelectedRecurringToAdd((prev) => ({
              ...prev,
              [nb.title]: true,
            }));
          });
        });

        sound.playCoins();
      }
    } catch (err) {
      console.error("Error reading attached statements:", err);
    } finally {
      setIsReadingFiles(false);
    }
  };

  const handleFileInputChange = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleAttachFiles(files);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleAttachFiles(files);
    }
  };

  const handleRemoveQueuedStatement = (fileNameToRemove) => {
    sound.playClick();
    setQueuedStatements((prev) => prev.filter((s) => s.fileName !== fileNameToRemove));
    if (activeStatementTab === fileNameToRemove) {
      setActiveStatementTab("all");
    }
  };

  const handleOwnerToggle = (fileName) => {
    sound.playClick();
    setQueuedStatements((prev) =>
      prev.map((s) => {
        if (s.fileName === fileName) {
          const nextUserId = s.userId === "sahil" ? "gloria" : "sahil";
          const nextOwner = {
            userId: nextUserId,
            userName: nextUserId === "sahil" ? "Sahil" : "Gloria",
            confidence: "manual_override",
            ledgerTitle: nextUserId === "sahil" ? "Sahil Sovereign Ledger" : "Gloria Sovereign Ledger",
            avatar: nextUserId === "sahil" ? "👑" : "🌸",
            color: nextUserId === "sahil" ? "#38bdf8" : "#f472b6",
            detectedBy: "Manual Sovereign Override",
          };
          return {
            ...s,
            userId: nextUserId,
            detectedOwner: nextOwner,
            parsedData: {
              ...s.parsedData,
              detectedOwner: nextOwner,
              userId: nextUserId,
              transactions: (s.parsedData.transactions || []).map((t) => ({
                ...t,
                userId: nextUserId,
              })),
            },
          };
        }
        return s;
      })
    );
  };

  // Aggregated data across all queued statements or single preset
  const isUsingUploadQueue = selectedPreset === "upload" && queuedStatements.length > 0;

  const currentDisplayStatements = useMemo(() => {
    if (isUsingUploadQueue) {
      if (activeStatementTab === "all") return queuedStatements;
      return queuedStatements.filter((s) => s.fileName === activeStatementTab);
    }
    return [
      {
        fileName: presetParsedData.statementFileName,
        fileSize: "Sample Preset",
        parsedData: presetParsedData,
        detectedOwner: presetParsedData.detectedOwner,
        userId: presetParsedData.userId,
      },
    ];
  }, [isUsingUploadQueue, queuedStatements, activeStatementTab, presetParsedData]);

  // Combined transactions for display
  const combinedTransactions = useMemo(() => {
    const list = [];
    currentDisplayStatements.forEach((stmt) => {
      (stmt.parsedData?.transactions || []).forEach((tx) => {
        list.push({
          ...tx,
          sourceFileName: stmt.fileName,
          ownerInfo: stmt.detectedOwner,
        });
      });
    });
    return list;
  }, [currentDisplayStatements]);

  // Combined billing updates
  const combinedBillingUpdates = useMemo(() => {
    const list = [];
    currentDisplayStatements.forEach((stmt) => {
      (stmt.parsedData?.billingUpdates || []).forEach((b) => {
        list.push(b);
      });
    });
    return list;
  }, [currentDisplayStatements]);

  // Combined recurring candidates
  const combinedRecurringCandidates = useMemo(() => {
    const list = [];
    currentDisplayStatements.forEach((stmt) => {
      (stmt.parsedData?.newlyIdentifiedRecurringBills || []).forEach((nb) => {
        list.push({
          ...nb,
          ownerInfo: stmt.detectedOwner,
        });
      });
    });
    return list;
  }, [currentDisplayStatements]);

  // Execute multi-statement import
  const handleExecuteImport = () => {
    sound.playCoins();

    let result;

    if (isUsingUploadQueue) {
      // Pass all queued statements to batch ingestion
      result = importStatementsExecution({
        statements: queuedStatements.map((stmt) => ({
          ...stmt,
          transactions: (stmt.parsedData.transactions || []).map((t) => ({
            ...t,
            category: categoryOverrides[t.id] || t.category,
          })),
          billingUpdates: syncBillsEnabled ? stmt.parsedData.billingUpdates : [],
          newBillsToAdd: (stmt.parsedData.newlyIdentifiedRecurringBills || []).filter(
            (nb) => selectedRecurringToAdd[nb.title] !== false
          ),
        })),
      });

      // Switch scope based on users present
      const userSet = new Set(queuedStatements.map((s) => s.userId));
      if (userSet.size === 1) {
        setFinanceScope(Array.from(userSet)[0]);
      } else {
        setFinanceScope("joint");
      }
    } else {
      // Single preset import
      const finalTxs = presetParsedData.transactions.map((tx) => ({
        ...tx,
        category: categoryOverrides[tx.id] || tx.category,
      }));
      const finalBilling = syncBillsEnabled ? presetParsedData.billingUpdates : [];
      const finalRecurring = presetParsedData.newlyIdentifiedRecurringBills.filter(
        (nb) => selectedRecurringToAdd[nb.title] !== false
      );

      result = importStatementsExecution({
        transactions: finalTxs,
        billingUpdates: finalBilling,
        newBillsToAdd: finalRecurring,
        statementFilename: presetParsedData.statementFileName,
        detectedUser: presetParsedData.userId,
      });

      setFinanceScope(presetParsedData.userId || "joint");
    }

    setImportResults(result);
    setIsSuccessView(true);
  };

  const handleResetAndClose = () => {
    setIsSuccessView(false);
    setImportResults(null);
    setQueuedStatements([]);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div style={styles.backdrop} onClick={handleResetAndClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div style={styles.header}>
          <div style={styles.headerTitleWrap}>
            <div style={styles.headerAvatar}>
              <ShieldCheck size={24} color="#34d399" />
            </div>
            <div>
              <div style={styles.badgeRow}>
                <span style={styles.sovereignBadge}>UNIVERSAL STATEMENT INGESTION</span>
                <span style={styles.bankTag}>AUTO-DETECTS SAHIL OR GLORIA</span>
              </div>
              <h2 style={styles.modalTitle}>Upload Bank Statements</h2>
              <p style={styles.modalSub}>
                Attach one or multiple statements from Mac Downloads • Reads account holder, normalizes dates, auto-categorizes, and updates recurring bills
              </p>
            </div>
          </div>

          <button style={styles.closeBtn} onClick={handleResetAndClose}>
            <X size={18} />
          </button>
        </div>

        {/* Success View */}
        {isSuccessView && importResults ? (
          <div style={styles.successContainer}>
            <div style={styles.successIconBox}>
              <CheckCircle2 size={48} color="#10b981" />
            </div>
            <h3 style={styles.successTitle}>Statements Successfully Ingested!</h3>
            <p style={styles.successDesc}>
              {importResults.filesCount || 1} statement file(s) were parsed, account holders recognized, and transactions reconciled into the Financial Energy Command.
            </p>

            <div style={styles.successSummaryGrid}>
              <div style={styles.successStatCard}>
                <span style={styles.successStatLabel}>Statements Processed</span>
                <span style={{ ...styles.successStatVal, color: "#38bdf8" }}>
                  {importResults.filesCount || 1} files
                </span>
                <span style={styles.successStatSub}>Sahil & Gloria Sovereign ledgers</span>
              </div>

              <div style={styles.successStatCard}>
                <span style={styles.successStatLabel}>Transactions Recognized</span>
                <span style={styles.successStatVal}>{importResults.transactionsCount} items</span>
                <span style={styles.successStatSub}>Dates & categories indexed</span>
              </div>

              <div style={styles.successStatCard}>
                <span style={styles.successStatLabel}>Bills Marked as Paid</span>
                <span style={{ ...styles.successStatVal, color: "#34d399" }}>
                  {importResults.billsUpdatedCount} bills synced
                </span>
                <span style={styles.successStatSub}>Household & personal bills updated</span>
              </div>

              <div style={styles.successStatCard}>
                <span style={styles.successStatLabel}>Recurring Bills Added</span>
                <span style={{ ...styles.successStatVal, color: "#c084fc" }}>
                  {importResults.newBillsCount} subscriptions
                </span>
                <span style={styles.successStatSub}>Tracked for automated bill control</span>
              </div>
            </div>

            <button style={styles.confirmBtn} onClick={handleResetAndClose}>
              <Check size={16} />
              <span>Return to Financial Energy Command</span>
            </button>
          </div>
        ) : (
          <div style={styles.modalBody}>
            {/* Statement Source Presets */}
            <div style={styles.presetTabsRow}>
              <button
                style={{
                  ...styles.presetTab,
                  ...(selectedPreset === "upload" ? styles.presetTabActive : {}),
                }}
                onClick={() => {
                  sound.playClick();
                  setSelectedPreset("upload");
                }}
              >
                <FolderOpen size={14} />
                <span>Attach Files from Mac {queuedStatements.length > 0 && `(${queuedStatements.length})`}</span>
              </button>

              <button
                style={{
                  ...styles.presetTab,
                  ...(selectedPreset === "gloria_chase_aug" ? styles.presetTabActive : {}),
                }}
                onClick={() => {
                  sound.playClick();
                  setSelectedPreset("gloria_chase_aug");
                }}
              >
                <span>🌸 Gloria (Chase Aug • 26 txs)</span>
              </button>

              <button
                style={{
                  ...styles.presetTab,
                  ...(selectedPreset === "gloria_chase_sep" ? styles.presetTabActive : {}),
                }}
                onClick={() => {
                  sound.playClick();
                  setSelectedPreset("gloria_chase_sep");
                }}
              >
                <span>🌸 Gloria (Chase Sep • 18 txs)</span>
              </button>

              <button
                style={{
                  ...styles.presetTab,
                  ...(selectedPreset === "gloria_chase_oct" ? styles.presetTabActive : {}),
                }}
                onClick={() => {
                  sound.playClick();
                  setSelectedPreset("gloria_chase_oct");
                }}
              >
                <span>🌸 Gloria (Chase Oct • 22 txs)</span>
              </button>

              <button
                style={{
                  ...styles.presetTab,
                  ...(selectedPreset === "sahil_chase" ? styles.presetTabActive : {}),
                }}
                onClick={() => {
                  sound.playClick();
                  setSelectedPreset("sahil_chase");
                }}
              >
                <span>👑 Sahil (Chase Client)</span>
              </button>

              <button
                style={{
                  ...styles.presetTab,
                  ...(selectedPreset === "gloria_capitalone" ? styles.presetTabActive : {}),
                }}
                onClick={() => {
                  sound.playClick();
                  setSelectedPreset("gloria_capitalone");
                }}
              >
                <span>🌸 Gloria (Capital One)</span>
              </button>

              <button
                style={{
                  ...styles.presetTab,
                  ...(selectedPreset === "paste" ? styles.presetTabActive : {}),
                }}
                onClick={() => {
                  sound.playClick();
                  setSelectedPreset("paste");
                }}
              >
                <FileText size={14} />
                <span>Paste Text / CSV</span>
              </button>
            </div>

            {/* Upload Dropzone Section (Allows Multiple Files) */}
            {selectedPreset === "upload" && (
              <div
                style={{
                  ...styles.dropzone,
                  ...(isDragging ? styles.dropzoneActive : {}),
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                }}
                onDrop={handleDrop}
              >
                <input
                  type="file"
                  id="multi-statement-input"
                  multiple
                  accept=".pdf,.csv,.txt,.tsv,.png,.jpg,.jpeg,.webp"
                  style={{ display: "none" }}
                  onChange={handleFileInputChange}
                />

                <div style={styles.dropzoneIconBox}>
                  <Upload size={28} color="#00f0ff" />
                </div>

                <div style={styles.dropzoneTextWrap}>
                  <h4 style={styles.dropzoneTitle}>
                    Attach Bank Statements from your Mac (Multiple Files Supported)
                  </h4>
                  <p style={styles.dropzoneSub}>
                    Select 1 or more PDF, CSV, or screenshot statements from your Downloads folder.
                    <br />
                    The AI engine automatically reads the name on each statement to assign it to <strong>Sahil</strong> or <strong>Gloria</strong>.
                  </p>
                </div>

                <label htmlFor="multi-statement-input" style={styles.browseBtn}>
                  <FolderOpen size={15} />
                  <span>Browse Downloads / Select Multiple Files</span>
                </label>
              </div>
            )}

            {/* Queued Statements Tray (Shows multiple files with recognized owner) */}
            {isUsingUploadQueue && (
              <div style={styles.queueContainer}>
                <div style={styles.queueHeaderRow}>
                  <div style={styles.queueHeaderTitle}>
                    <Layers size={15} color="#34d399" />
                    <span>{queuedStatements.length} Statement(s) Queued for Ingestion</span>
                  </div>

                  <div style={styles.queueTabs}>
                    <button
                      style={{
                        ...styles.queueTabBtn,
                        ...(activeStatementTab === "all" ? styles.queueTabBtnActive : {}),
                      }}
                      onClick={() => setActiveStatementTab("all")}
                    >
                      All ({combinedTransactions.length} txs)
                    </button>
                    {queuedStatements.map((s) => (
                      <button
                        key={s.fileName}
                        style={{
                          ...styles.queueTabBtn,
                          ...(activeStatementTab === s.fileName ? styles.queueTabBtnActive : {}),
                        }}
                        onClick={() => setActiveStatementTab(s.fileName)}
                      >
                        {s.detectedOwner?.avatar} {s.fileName}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Per-File Summary Cards */}
                <div style={styles.fileCardsRow}>
                  {queuedStatements.map((stmt) => {
                    const owner = stmt.detectedOwner;
                    return (
                      <div key={stmt.fileName} style={styles.fileCard}>
                        <div style={styles.fileCardTop}>
                          <div style={styles.fileNameWrap}>
                            <Paperclip size={14} color="#94a3b8" />
                            <span style={styles.fileCardName}>{stmt.fileName}</span>
                            <span style={styles.fileCardSize}>({stmt.fileSize})</span>
                          </div>

                          <button
                            style={styles.fileRemoveBtn}
                            onClick={() => handleRemoveQueuedStatement(stmt.fileName)}
                            title="Remove file from queue"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>

                        {/* Owner Detection Pill with 1-Click Toggle */}
                        <div style={styles.ownerRow}>
                          <button
                            style={{
                              ...styles.ownerPill,
                              borderColor: owner?.color || "#38bdf8",
                              background: `${owner?.color}15`,
                            }}
                            onClick={() => handleOwnerToggle(stmt.fileName)}
                            title="Click to toggle between Sahil and Gloria"
                          >
                            <UserCheck size={13} color={owner?.color || "#38bdf8"} />
                            <span style={{ color: owner?.color || "#38bdf8", fontWeight: 700 }}>
                              {owner?.ledgerTitle || "Detected Ledger"}
                            </span>
                            <span style={styles.ownerToggleHint}>[Click to Switch]</span>
                          </button>

                          <span style={styles.detectionBasisTag}>
                            {owner?.detectedBy || "Auto-Matched"}
                          </span>
                        </div>

                        {/* Statement Quick Stats */}
                        <div style={styles.fileStatsRow}>
                          <span style={styles.fileStatItem}>
                            <strong>{stmt.parsedData?.transactions?.length || 0}</strong> txs
                          </span>
                          <span style={styles.fileStatItem}>
                            <strong>{stmt.parsedData?.billingUpdates?.length || 0}</strong> bills paid
                          </span>
                          <span style={styles.fileStatItem}>
                            <strong>{stmt.parsedData?.newlyIdentifiedRecurringBills?.length || 0}</strong> recurring
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Paste Text / CSV Input View */}
            {selectedPreset === "paste" && (
              <div style={styles.pasteBox}>
                <label style={styles.pasteLabel}>Paste Statement Raw CSV or Text Rows:</label>
                <textarea
                  style={styles.pasteTextarea}
                  rows={4}
                  placeholder={`Date, Merchant, Amount\n11/08/2026, AT&T Fiber Internet, -85.00\n11/07/2026, Equinox Sports Club, -160.00\n11/05/2026, Direct Deposit Retainer, 4500.00`}
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                />
              </div>
            )}

            {/* Batch Reconciliation Summary Metrics */}
            <div style={styles.metricsGrid}>
              <div style={styles.metricCard}>
                <span style={styles.metricLabel}>Total Inflow (Credits)</span>
                <span style={{ ...styles.metricVal, color: "#34d399" }}>
                  +${combinedTransactions.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                </span>
                <span style={styles.metricSub}>Consulting & retainers recognized</span>
              </div>

              <div style={styles.metricCard}>
                <span style={styles.metricLabel}>Total Outflow (Debits)</span>
                <span style={{ ...styles.metricVal, color: "#f87171" }}>
                  -${Math.abs(combinedTransactions.filter((t) => t.amount < 0).reduce((s, t) => s + t.amount, 0)).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                </span>
                <span style={styles.metricSub}>Living expenses & bills</span>
              </div>

              <div style={styles.metricCard}>
                <span style={styles.metricLabel}>Bills Matched as Paid</span>
                <span style={{ ...styles.metricVal, color: "#00f0ff" }}>
                  {combinedBillingUpdates.length} Bills
                </span>
                <span style={styles.metricSub}>Equinox, BCBS, AT&T, etc.</span>
              </div>

              <div style={styles.metricCard}>
                <span style={styles.metricLabel}>Recurring Subscriptions</span>
                <span style={{ ...styles.metricVal, color: "#c084fc" }}>
                  {combinedRecurringCandidates.length} Detected
                </span>
                <span style={styles.metricSub}>Identified recurring commitments</span>
              </div>
            </div>

            {/* Bills Sync Checklist */}
            {combinedBillingUpdates.length > 0 && (
              <div style={styles.billingSyncBox}>
                <div style={styles.syncBoxHeader}>
                  <div style={styles.syncHeaderTitle}>
                    <ShieldCheck size={16} color="#34d399" />
                    <span style={styles.syncTitleText}>
                      Auto-Update Existing Bills to PAID ({combinedBillingUpdates.length})
                    </span>
                  </div>
                  <label style={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={syncBillsEnabled}
                      onChange={(e) => setSyncBillsEnabled(e.target.checked)}
                    />
                    <span>Apply Bill Status Updates</span>
                  </label>
                </div>

                <div style={styles.billsList}>
                  {combinedBillingUpdates.map((bu, i) => (
                    <div key={i} style={styles.billItem}>
                      <span style={styles.billTitle}>{bu.billTitle}</span>
                      <span style={styles.billAmt}>${bu.billAmount.toFixed(2)}</span>
                      <span style={styles.billPaidBadge}>PAID VIA STATEMENT</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recurring Candidates Discovered */}
            {combinedRecurringCandidates.length > 0 && (
              <div style={styles.recurringBox}>
                <div style={styles.recurringHeader}>
                  <Sparkles size={16} color="#c084fc" />
                  <span style={styles.recurringTitleText}>
                    Discovered Recurring Subscriptions ({combinedRecurringCandidates.length})
                  </span>
                </div>

                <div style={styles.recurringList}>
                  {combinedRecurringCandidates.map((cand, i) => (
                    <div key={i} style={styles.recurringItem}>
                      <label style={styles.recurringCheckboxLabel}>
                        <input
                          type="checkbox"
                          checked={selectedRecurringToAdd[cand.title] !== false}
                          onChange={() => {
                            sound.playClick();
                            setSelectedRecurringToAdd((prev) => ({
                              ...prev,
                              [cand.title]: !prev[cand.title],
                            }));
                          }}
                        />
                        <div>
                          <span style={styles.recurringItemTitle}>{cand.title}</span>
                          <span style={styles.recurringItemMeta}>
                            ${cand.amount.toFixed(2)} / mo • Assigned to {cand.ownerInfo?.userName || "User"}
                          </span>
                        </div>
                      </label>
                      <span style={styles.recurringFreqTag}>Auto-Track</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recognized Transactions Table */}
            <div style={styles.txTableSection}>
              <div style={styles.tableHeaderRow}>
                <h4 style={styles.tableTitle}>
                  Recognized Line Items ({combinedTransactions.length} Transactions)
                </h4>
                <span style={styles.tableSubtitle}>
                  Dates normalized, account holders classified & categories indexed
                </span>
              </div>

              <div style={styles.tableWrap}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>Owner</th>
                      <th style={styles.th}>Normalized Date</th>
                      <th style={styles.th}>Merchant / Entity</th>
                      <th style={styles.th}>Category</th>
                      <th style={styles.thRight}>Amount</th>
                      <th style={styles.th}>Reconciliation Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {combinedTransactions.map((tx) => {
                      const isExpense = tx.amount < 0;
                      return (
                        <tr key={tx.id} style={styles.tr}>
                          <td style={styles.td}>
                            <span
                              style={{
                                ...styles.ownerMiniBadge,
                                borderColor: tx.ownerInfo?.color || "#38bdf8",
                                color: tx.ownerInfo?.color || "#38bdf8",
                              }}
                            >
                              {tx.ownerInfo?.avatar || "👑"} {tx.ownerInfo?.userName || (tx.userId === "gloria" ? "Gloria" : "Sahil")}
                            </span>
                          </td>
                          <td style={styles.td}>
                            <div style={styles.dateCell}>
                              <Calendar size={13} color="#94a3b8" />
                              <span style={styles.dateFormatted}>{tx.dateFormatted || tx.date}</span>
                            </div>
                          </td>
                          <td style={styles.td}>
                            <span style={styles.merchantText}>{tx.merchant}</span>
                          </td>
                          <td style={styles.td}>
                            <select
                              style={styles.categorySelect}
                              value={categoryOverrides[tx.id] || tx.category}
                              onChange={(e) => {
                                setCategoryOverrides((prev) => ({
                                  ...prev,
                                  [tx.id]: e.target.value,
                                }));
                              }}
                            >
                              {STATEMENT_CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>
                                  {cat}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td style={styles.tdRight}>
                            <span style={isExpense ? styles.amountExpense : styles.amountIncome}>
                              {isExpense ? "-" : "+"}
                              ${Math.abs(tx.amount).toFixed(2)}
                            </span>
                          </td>
                          <td style={styles.td}>
                            {tx.willUpdateBillToPaid ? (
                              <span style={styles.actionBillPaid}>Auto-Updates Bill to PAID</span>
                            ) : tx.isRecurringCandidate ? (
                              <span style={styles.actionRecurring}>Recurring Subscription</span>
                            ) : (
                              <span style={styles.actionReconciled}>Verified Sovereign Item</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Execution Footer */}
            <div style={styles.footerRow}>
              <div style={styles.footerNote}>
                <CheckCircle2 size={15} color="#34d399" />
                <span>
                  Ready to ingest {combinedTransactions.length} items across {isUsingUploadQueue ? queuedStatements.length : 1} statement(s) into sovereign ledgers.
                </span>
              </div>

              <div style={{ display: "flex", gap: "10px" }}>
                <button style={styles.cancelBtn} onClick={handleResetAndClose}>
                  Cancel
                </button>

                <button style={styles.executeBtn} onClick={handleExecuteImport}>
                  <Check size={16} />
                  <span>
                    {isUsingUploadQueue && queuedStatements.length > 1
                      ? `Confirm & Ingest All ${queuedStatements.length} Statements`
                      : "Confirm & Ingest Statement Entries"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  backdrop: {
    position: "fixed",
    inset: 0,
    backgroundColor: "rgba(3, 7, 18, 0.85)",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    zIndex: 100,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
  },
  modal: {
    width: "100%",
    maxWidth: "1050px",
    maxHeight: "92vh",
    backgroundColor: "#090d16",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    borderRadius: "20px",
    display: "flex",
    flexDirection: "column",
    boxShadow: "0 25px 60px -15px rgba(0, 0, 0, 0.8)",
    overflow: "hidden",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "20px 24px",
    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
    backgroundColor: "rgba(15, 23, 42, 0.6)",
  },
  headerTitleWrap: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  headerAvatar: {
    width: "44px",
    height: "44px",
    borderRadius: "12px",
    background: "rgba(16, 185, 129, 0.15)",
    border: "1px solid rgba(16, 185, 129, 0.35)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  badgeRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "4px",
  },
  sovereignBadge: {
    fontSize: "0.62rem",
    fontWeight: 800,
    padding: "2px 7px",
    borderRadius: "4px",
    background: "rgba(16, 185, 129, 0.2)",
    color: "#34d399",
    border: "1px solid rgba(16, 185, 129, 0.35)",
    letterSpacing: "0.06em",
  },
  bankTag: {
    fontSize: "0.62rem",
    fontWeight: 700,
    padding: "2px 7px",
    borderRadius: "4px",
    background: "rgba(56, 189, 248, 0.15)",
    color: "#38bdf8",
    border: "1px solid rgba(56, 189, 248, 0.3)",
  },
  modalTitle: {
    margin: 0,
    fontSize: "1.25rem",
    fontWeight: 800,
    color: "#ffffff",
  },
  modalSub: {
    margin: "3px 0 0 0",
    fontSize: "0.78rem",
    color: "#94a3b8",
  },
  closeBtn: {
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "8px",
    color: "#94a3b8",
    padding: "6px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  modalBody: {
    padding: "20px 24px",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  presetTabsRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flexWrap: "wrap",
    paddingBottom: "4px",
    borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
  },
  presetTab: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "7px 12px",
    borderRadius: "8px",
    background: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    color: "#94a3b8",
    fontSize: "0.76rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.15s ease",
  },
  presetTabActive: {
    background: "rgba(16, 185, 129, 0.18)",
    borderColor: "rgba(16, 185, 129, 0.45)",
    color: "#ffffff",
  },
  dropzone: {
    border: "2px dashed rgba(0, 240, 255, 0.35)",
    borderRadius: "14px",
    padding: "24px",
    backgroundColor: "rgba(0, 240, 255, 0.03)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    gap: "12px",
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  dropzoneActive: {
    borderColor: "#00f0ff",
    backgroundColor: "rgba(0, 240, 255, 0.08)",
  },
  dropzoneIconBox: {
    width: "50px",
    height: "50px",
    borderRadius: "14px",
    background: "rgba(0, 240, 255, 0.12)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  dropzoneTextWrap: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  dropzoneTitle: {
    margin: 0,
    fontSize: "0.95rem",
    fontWeight: 700,
    color: "#ffffff",
  },
  dropzoneSub: {
    margin: 0,
    fontSize: "0.78rem",
    color: "#94a3b8",
    lineHeight: 1.4,
  },
  browseBtn: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    padding: "8px 16px",
    borderRadius: "10px",
    background: "linear-gradient(135deg, #00f0ff 0%, #0284c7 100%)",
    color: "#030712",
    fontSize: "0.80rem",
    fontWeight: 700,
    cursor: "pointer",
    boxShadow: "0 4px 15px rgba(0, 240, 255, 0.3)",
  },
  queueContainer: {
    background: "rgba(15, 23, 42, 0.5)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "12px",
    padding: "14px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  queueHeaderRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "10px",
  },
  queueHeaderTitle: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    fontSize: "0.82rem",
    fontWeight: 700,
    color: "#34d399",
  },
  queueTabs: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  queueTabBtn: {
    padding: "4px 8px",
    borderRadius: "6px",
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    color: "#cbd5e1",
    fontSize: "0.70rem",
    fontWeight: 600,
    cursor: "pointer",
  },
  queueTabBtnActive: {
    background: "rgba(56, 189, 248, 0.2)",
    borderColor: "#38bdf8",
    color: "#ffffff",
  },
  fileCardsRow: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "10px",
  },
  fileCard: {
    background: "rgba(3, 7, 18, 0.6)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "10px",
    padding: "10px 12px",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  fileCardTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  fileNameWrap: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    minWidth: 0,
  },
  fileCardName: {
    fontSize: "0.78rem",
    fontWeight: 600,
    color: "#ffffff",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  fileCardSize: {
    fontSize: "0.68rem",
    color: "#64748b",
  },
  fileRemoveBtn: {
    background: "transparent",
    border: "none",
    color: "#ef4444",
    cursor: "pointer",
    padding: "2px",
  },
  ownerRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "8px",
  },
  ownerPill: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "3px 8px",
    borderRadius: "6px",
    border: "1px solid",
    cursor: "pointer",
    fontSize: "0.72rem",
  },
  ownerToggleHint: {
    fontSize: "0.60rem",
    color: "#94a3b8",
    marginLeft: "4px",
  },
  detectionBasisTag: {
    fontSize: "0.62rem",
    color: "#64748b",
    fontStyle: "italic",
  },
  fileStatsRow: {
    display: "flex",
    gap: "12px",
    fontSize: "0.70rem",
    color: "#94a3b8",
    paddingTop: "4px",
    borderTop: "1px solid rgba(255, 255, 255, 0.04)",
  },
  fileStatItem: {
    display: "inline-flex",
    alignItems: "center",
    gap: "3px",
  },
  pasteBox: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  pasteLabel: {
    fontSize: "0.78rem",
    fontWeight: 600,
    color: "#94a3b8",
  },
  pasteTextarea: {
    width: "100%",
    backgroundColor: "rgba(3, 7, 18, 0.6)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "8px",
    color: "#ffffff",
    padding: "10px",
    fontSize: "0.78rem",
    fontFamily: "monospace",
    resize: "vertical",
    boxSizing: "border-box",
  },
  metricsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "10px",
  },
  metricCard: {
    background: "rgba(15, 23, 42, 0.4)",
    border: "1px solid rgba(255, 255, 255, 0.06)",
    borderRadius: "10px",
    padding: "10px 12px",
    display: "flex",
    flexDirection: "column",
    gap: "2px",
  },
  metricLabel: {
    fontSize: "0.68rem",
    color: "#94a3b8",
  },
  metricVal: {
    fontSize: "1.05rem",
    fontWeight: 800,
  },
  metricSub: {
    fontSize: "0.62rem",
    color: "#64748b",
  },
  billingSyncBox: {
    background: "rgba(16, 185, 129, 0.06)",
    border: "1px solid rgba(16, 185, 129, 0.25)",
    borderRadius: "10px",
    padding: "12px 14px",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  syncBoxHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  syncHeaderTitle: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  syncTitleText: {
    fontSize: "0.82rem",
    fontWeight: 700,
    color: "#34d399",
  },
  checkboxLabel: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "0.72rem",
    color: "#cbd5e1",
    cursor: "pointer",
  },
  billsList: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  billItem: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "4px 8px",
    background: "rgba(255, 255, 255, 0.03)",
    borderRadius: "6px",
  },
  billTitle: {
    fontSize: "0.76rem",
    color: "#ffffff",
    fontWeight: 600,
  },
  billAmt: {
    fontSize: "0.76rem",
    color: "#34d399",
    fontWeight: 700,
  },
  billPaidBadge: {
    fontSize: "0.58rem",
    fontWeight: 800,
    color: "#34d399",
    background: "rgba(16, 185, 129, 0.15)",
    padding: "2px 6px",
    borderRadius: "4px",
  },
  recurringBox: {
    background: "rgba(168, 85, 247, 0.06)",
    border: "1px solid rgba(168, 85, 247, 0.25)",
    borderRadius: "10px",
    padding: "12px 14px",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  recurringHeader: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  recurringTitleText: {
    fontSize: "0.82rem",
    fontWeight: 700,
    color: "#c084fc",
  },
  recurringList: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  recurringItem: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "6px 10px",
    background: "rgba(255, 255, 255, 0.03)",
    borderRadius: "6px",
  },
  recurringCheckboxLabel: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    cursor: "pointer",
  },
  recurringItemTitle: {
    fontSize: "0.76rem",
    color: "#ffffff",
    fontWeight: 600,
    display: "block",
  },
  recurringItemMeta: {
    fontSize: "0.64rem",
    color: "#94a3b8",
    display: "block",
  },
  recurringFreqTag: {
    fontSize: "0.58rem",
    fontWeight: 800,
    color: "#c084fc",
    background: "rgba(168, 85, 247, 0.15)",
    padding: "2px 6px",
    borderRadius: "4px",
  },
  txTableSection: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  tableHeaderRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  tableTitle: {
    margin: 0,
    fontSize: "0.88rem",
    fontWeight: 700,
    color: "#ffffff",
  },
  tableSubtitle: {
    fontSize: "0.68rem",
    color: "#64748b",
  },
  tableWrap: {
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "10px",
    overflow: "hidden",
    maxHeight: "260px",
    overflowY: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: "0.74rem",
  },
  th: {
    textAlign: "left",
    padding: "8px 12px",
    backgroundColor: "rgba(15, 23, 42, 0.9)",
    color: "#94a3b8",
    fontSize: "0.68rem",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    position: "sticky",
    top: 0,
    zIndex: 1,
  },
  thRight: {
    textAlign: "right",
    padding: "8px 12px",
    backgroundColor: "rgba(15, 23, 42, 0.9)",
    color: "#94a3b8",
    fontSize: "0.68rem",
    fontWeight: 700,
    textTransform: "uppercase",
    position: "sticky",
    top: 0,
    zIndex: 1,
  },
  tr: {
    borderBottom: "1px solid rgba(255, 255, 255, 0.04)",
  },
  td: {
    padding: "7px 12px",
    color: "#cbd5e1",
  },
  tdRight: {
    padding: "7px 12px",
    textAlign: "right",
  },
  ownerMiniBadge: {
    fontSize: "0.62rem",
    fontWeight: 700,
    padding: "2px 6px",
    borderRadius: "4px",
    border: "1px solid",
    whiteSpace: "nowrap",
  },
  dateCell: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    whiteSpace: "nowrap",
  },
  dateFormatted: {
    color: "#e2e8f0",
  },
  merchantText: {
    fontWeight: 600,
    color: "#ffffff",
  },
  categorySelect: {
    background: "rgba(255, 255, 255, 0.06)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    borderRadius: "6px",
    color: "#ffffff",
    fontSize: "0.72rem",
    padding: "3px 6px",
  },
  amountIncome: {
    color: "#34d399",
    fontWeight: 700,
  },
  amountExpense: {
    color: "#f87171",
    fontWeight: 700,
  },
  actionBillPaid: {
    fontSize: "0.60rem",
    fontWeight: 800,
    color: "#34d399",
    background: "rgba(16, 185, 129, 0.15)",
    padding: "2px 6px",
    borderRadius: "4px",
  },
  actionRecurring: {
    fontSize: "0.60rem",
    fontWeight: 800,
    color: "#c084fc",
    background: "rgba(168, 85, 247, 0.15)",
    padding: "2px 6px",
    borderRadius: "4px",
  },
  actionReconciled: {
    fontSize: "0.60rem",
    color: "#94a3b8",
  },
  footerRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: "12px",
    borderTop: "1px solid rgba(255, 255, 255, 0.08)",
  },
  footerNote: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "0.72rem",
    color: "#34d399",
  },
  cancelBtn: {
    padding: "8px 14px",
    borderRadius: "8px",
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    color: "#94a3b8",
    fontSize: "0.76rem",
    fontWeight: 600,
    cursor: "pointer",
  },
  executeBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 18px",
    borderRadius: "8px",
    background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    color: "#ffffff",
    fontSize: "0.78rem",
    fontWeight: 700,
    cursor: "pointer",
    boxShadow: "0 4px 15px rgba(16, 185, 129, 0.35)",
  },
  successContainer: {
    padding: "40px 30px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    gap: "16px",
  },
  successIconBox: {
    width: "72px",
    height: "72px",
    borderRadius: "50%",
    background: "rgba(16, 185, 129, 0.15)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  successTitle: {
    margin: 0,
    fontSize: "1.4rem",
    fontWeight: 800,
    color: "#ffffff",
  },
  successDesc: {
    margin: 0,
    fontSize: "0.85rem",
    color: "#94a3b8",
    maxWidth: "520px",
    lineHeight: 1.4,
  },
  successSummaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "12px",
    width: "100%",
    margin: "12px 0",
  },
  successStatCard: {
    background: "rgba(15, 23, 42, 0.6)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "12px",
    padding: "14px",
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  successStatLabel: {
    fontSize: "0.72rem",
    color: "#94a3b8",
  },
  successStatVal: {
    fontSize: "1.15rem",
    fontWeight: 800,
    color: "#ffffff",
  },
  successStatSub: {
    fontSize: "0.65rem",
    color: "#64748b",
  },
  confirmBtn: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "10px 24px",
    borderRadius: "10px",
    background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    color: "#ffffff",
    fontSize: "0.85rem",
    fontWeight: 700,
    cursor: "pointer",
    boxShadow: "0 4px 15px rgba(16, 185, 129, 0.35)",
  },
};
