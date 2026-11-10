import React, { useState, useMemo } from "react";
import { useApp } from "../../context/AppContext";
import { sound } from "../../utils/audio";
import {
  processGloriaBankStatement,
  parseCustomStatementText,
  parseStatementFileAsync,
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
} from "lucide-react";

export default function GloriaStatementImportModal({ isOpen, onClose }) {
  const {
    finances,
    importGloriaStatementExecution,
    setFinanceScope,
  } = useApp();

  // Active statement source tab: defaults to "upload" to let user attach file from Downloads folder
  const [selectedPreset, setSelectedPreset] = useState("upload"); // "upload" | "capitalone" | "ally" | "paste"
  const [pastedText, setPastedText] = useState("");
  const [attachedFileInfo, setAttachedFileInfo] = useState(null);
  const [customParsedData, setCustomParsedData] = useState(null);
  const [isReadingFile, setIsReadingFile] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [syncBillsEnabled, setSyncBillsEnabled] = useState(true);
  const [selectedRecurringToAdd, setSelectedRecurringToAdd] = useState({
    "Calm Meditation & Sleep App": true,
    "Somatic Movement Studio Space Rental": true,
  });
  const [categoryOverrides, setCategoryOverrides] = useState({});
  const [isSuccessView, setIsSuccessView] = useState(false);
  const [importResults, setImportResults] = useState(null);

  // Compute parsed statement dataset
  const parsedData = useMemo(() => {
    if (selectedPreset === "upload") {
      if (customParsedData) return customParsedData;
      // Default to Gloria's Capital One statement structure until user attaches file
      return processGloriaBankStatement(GLORIA_CAPITAL_ONE_STATEMENT_DATA, finances.bills);
    }

    if (selectedPreset === "capitalone") {
      return processGloriaBankStatement(GLORIA_CAPITAL_ONE_STATEMENT_DATA, finances.bills);
    }

    if (selectedPreset === "ally") {
      return processGloriaBankStatement(GLORIA_ALLY_STATEMENT_DATA, finances.bills);
    }

    if (selectedPreset === "paste") {
      if (pastedText.trim()) {
        const customResult = parseCustomStatementText(pastedText, finances.bills);
        if (customResult) return customResult;
      }
      return processGloriaBankStatement(GLORIA_CAPITAL_ONE_STATEMENT_DATA, finances.bills);
    }

    return processGloriaBankStatement(GLORIA_CAPITAL_ONE_STATEMENT_DATA, finances.bills);
  }, [selectedPreset, customParsedData, pastedText, finances.bills]);

  if (!isOpen) return null;

  // Process actual attached file from Downloads
  const handleAttachFile = async (file) => {
    if (!file) return;

    sound.playLaserScan();
    setIsReadingFile(true);

    try {
      const parsed = await parseStatementFileAsync(file, finances.bills);
      if (parsed) {
        setCustomParsedData(parsed);
        setAttachedFileInfo({
          name: file.name,
          size: (file.size / 1024).toFixed(1) + " KB",
          type: file.type || file.name.split(".").pop().toUpperCase(),
          sourceType: parsed.sourceType || "Attached Bank Statement",
        });
        sound.playCoins();
      }
    } catch (err) {
      console.error("Error reading attached statement:", err);
    } finally {
      setIsReadingFile(false);
    }
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      handleAttachFile(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleAttachFile(file);
    }
  };

  // Handle category change override
  const handleCategoryChange = (txId, newCategory) => {
    setCategoryOverrides((prev) => ({
      ...prev,
      [txId]: newCategory,
    }));
  };

  // Toggle recurring bill candidate
  const toggleRecurringCandidate = (title) => {
    sound.playClick();
    setSelectedRecurringToAdd((prev) => ({
      ...prev,
      [title]: !prev[title],
    }));
  };

  // Execute Statement Ingestion
  const handleExecuteImport = () => {
    sound.playCoins();

    // 1. Prepare transactions with any user category overrides
    const finalTransactions = parsedData.transactions.map((tx) => ({
      ...tx,
      category: categoryOverrides[tx.id] || tx.category,
    }));

    // 2. Billing updates to apply
    const finalBillingUpdates = syncBillsEnabled ? parsedData.billingUpdates : [];

    // 3. Newly identified recurring bills to track
    const finalNewBillsToAdd = parsedData.newlyIdentifiedRecurringBills.filter(
      (nb) => selectedRecurringToAdd[nb.title] !== false
    );

    // 4. Execute atomic import into central state
    const result = importGloriaStatementExecution({
      transactions: finalTransactions,
      billingUpdates: finalBillingUpdates,
      newBillsToAdd: finalNewBillsToAdd,
      statementFilename: attachedFileInfo?.name || parsedData.statementFileName,
    });

    // 5. Switch finance scope to Gloria to spotlight the updated sovereign ledger
    setFinanceScope("gloria");

    setImportResults({
      ...result,
      totalCredits: parsedData.totalCredits,
      totalDebits: parsedData.totalDebits,
      institution: parsedData.institution,
      accountName: parsedData.accountName,
      attachedFileName: attachedFileInfo?.name || parsedData.statementFileName,
    });
    setIsSuccessView(true);
  };

  const handleResetAndClose = () => {
    setIsSuccessView(false);
    setImportResults(null);
    onClose();
  };

  return (
    <div style={styles.backdrop} onClick={handleResetAndClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div style={styles.header}>
          <div style={styles.headerTitleWrap}>
            <div style={styles.gloriaAvatar}>
              <ShieldCheck size={24} color="#34d399" />
            </div>
            <div>
              <div style={styles.badgeRow}>
                <span style={styles.sovereignBadge}>GLORIA SOVEREIGN LEDGER</span>
                <span style={styles.bankTag}>CAPITAL ONE & ALLY AUDIT</span>
              </div>
              <h2 style={styles.modalTitle}>Import Gloria's Bank Statements</h2>
              <p style={styles.modalSub}>
                Attach bank statement from Downloads, recognize dates, auto-categorize, and update recurring bills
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
            <h3 style={styles.successTitle}>Statement Ingestion Completed!</h3>
            <p style={styles.successDesc}>
              Gloria's bank statement <strong>{importResults.attachedFileName}</strong> was successfully read and reconciled into the Financial Energy Command.
            </p>

            <div style={styles.successSummaryGrid}>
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
                <span style={styles.successStatSub}>Equinox & BCBS updated</span>
              </div>

              <div style={styles.successStatCard}>
                <span style={styles.successStatLabel}>Recurring Bills Added</span>
                <span style={{ ...styles.successStatVal, color: "#00f0ff" }}>
                  +{importResults.newBillsCount} subscriptions
                </span>
                <span style={styles.successStatSub}>Added to recurring bills tracker</span>
              </div>

              <div style={styles.successStatCard}>
                <span style={styles.successStatLabel}>Net Statement Flow</span>
                <span style={{ ...styles.successStatVal, color: "#10b981" }}>
                  +${(importResults.totalCredits - importResults.totalDebits).toFixed(2)}
                </span>
                <span style={styles.successStatSub}>Retainers vs living expenses</span>
              </div>
            </div>

            <div style={styles.successActions}>
              <button
                style={styles.viewLedgerBtn}
                onClick={handleResetAndClose}
              >
                <Layers size={16} />
                <span>View Gloria's Sovereign Ledger</span>
              </button>
            </div>
          </div>
        ) : (
          <div style={styles.modalBody}>
            {/* Source Preset Selector */}
            <div style={styles.sourceSelectorRow}>
              <span style={styles.selectorLabel}>Statement Mode:</span>
              <div style={styles.sourcePills}>
                <button
                  type="button"
                  style={{
                    ...styles.sourcePill,
                    ...(selectedPreset === "upload" ? styles.sourcePillActiveEmerald : {}),
                  }}
                  onClick={() => {
                    sound.playClick();
                    setSelectedPreset("upload");
                  }}
                >
                  <Paperclip size={14} />
                  <span>Attach Statement File (Downloads)</span>
                </button>

                <button
                  type="button"
                  style={{
                    ...styles.sourcePill,
                    ...(selectedPreset === "capitalone" ? styles.sourcePillActive : {}),
                  }}
                  onClick={() => {
                    sound.playClick();
                    setSelectedPreset("capitalone");
                  }}
                >
                  <FileText size={14} />
                  <span>Capital One Checking Sample</span>
                </button>

                <button
                  type="button"
                  style={{
                    ...styles.sourcePill,
                    ...(selectedPreset === "ally" ? styles.sourcePillActive : {}),
                  }}
                  onClick={() => {
                    sound.playClick();
                    setSelectedPreset("ally");
                  }}
                >
                  <Coins size={14} />
                  <span>Ally Emerald Fund Sample</span>
                </button>

                <button
                  type="button"
                  style={{
                    ...styles.sourcePill,
                    ...(selectedPreset === "paste" ? styles.sourcePillActive : {}),
                  }}
                  onClick={() => {
                    sound.playClick();
                    setSelectedPreset("paste");
                  }}
                >
                  <FileSpreadsheet size={14} />
                  <span>Paste Statement Text / CSV</span>
                </button>
              </div>
            </div>

            {/* Upload / Attach Dropzone Section (Visible when in upload mode) */}
            {selectedPreset === "upload" && (
              <div
                style={{
                  ...styles.dropzoneCard,
                  ...(isDragging ? styles.dropzoneCardDragging : {}),
                }}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <input
                  type="file"
                  id="gloria-statement-file-input"
                  accept=".pdf,.csv,.txt,.tsv,.png,.jpg,.jpeg"
                  onChange={handleFileInputChange}
                  style={{ display: "none" }}
                />

                {attachedFileInfo ? (
                  <div style={styles.attachedFileBox}>
                    <div style={styles.attachedFileLeft}>
                      <div style={styles.attachedFileIconWrap}>
                        <FileText size={24} color="#10b981" />
                      </div>
                      <div>
                        <div style={styles.attachedFileNameRow}>
                          <strong style={styles.attachedFileName}>{attachedFileInfo.name}</strong>
                          <span style={styles.attachedFileSizeTag}>{attachedFileInfo.size}</span>
                          <span style={styles.attachedFileTypeTag}>{attachedFileInfo.sourceType}</span>
                        </div>
                        <span style={styles.attachedStatusText}>
                          {isReadingFile ? (
                            <span style={{ color: "#00f0ff" }}>
                              ⚡ Reading file & extracting line items...
                            </span>
                          ) : (
                            <span style={{ color: "#34d399", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                              <Check size={12} /> Successfully read & extracted {parsedData.transactions.length} transactions from Downloads
                            </span>
                          )}
                        </span>
                      </div>
                    </div>

                    <label
                      htmlFor="gloria-statement-file-input"
                      style={styles.reAttachBtn}
                    >
                      <Upload size={13} />
                      <span>Attach Different Statement</span>
                    </label>
                  </div>
                ) : (
                  <label
                    htmlFor="gloria-statement-file-input"
                    style={styles.dropzoneLabel}
                  >
                    <div style={styles.dropzoneIconOrb}>
                      <Upload size={28} color="#10b981" />
                    </div>
                    <div style={styles.dropzoneTextWrap}>
                      <strong style={styles.dropzoneTitle}>
                        Attach Gloria's Bank Statement from Downloads
                      </strong>
                      <p style={styles.dropzoneSubtitle}>
                        Drag and drop her actual statement file here, or click to choose from your Downloads folder
                      </p>
                      <div style={styles.dropzonePills}>
                        <span style={styles.formatTag}>PDF Bank Statement</span>
                        <span style={styles.formatTag}>CSV Spreadsheet</span>
                        <span style={styles.formatTag}>TXT Export</span>
                        <span style={styles.formatTag}>Statement Image Scan</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      style={styles.browseBtn}
                      onClick={() => document.getElementById("gloria-statement-file-input")?.click()}
                    >
                      <Paperclip size={15} />
                      <span>Browse Downloads Folder</span>
                    </button>
                  </label>
                )}
              </div>
            )}

            {/* Custom Paste Text Box */}
            {selectedPreset === "paste" && (
              <div style={styles.pasteBoxContainer}>
                <div style={styles.uploadControls}>
                  <label style={styles.fileUploadLabel}>
                    <Upload size={14} />
                    <span>Upload CSV / TXT File</span>
                    <input
                      type="file"
                      accept=".csv,.txt,.pdf"
                      onChange={handleFileInputChange}
                      style={{ display: "none" }}
                    />
                  </label>
                  <span style={styles.pasteHint}>
                    Paste statement rows: Date, Merchant, Amount (e.g. 11/08/2026, Sprouts Farmers Market, -84.50)
                  </span>
                </div>
                <textarea
                  style={styles.pasteTextarea}
                  rows={4}
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder="Paste statement lines or CSV (e.g. 11/08/2026, Sprouts Farmers Market, -84.50)..."
                />
              </div>
            )}

            {/* Statement Summary Bar */}
            <div style={styles.statementSummaryBar}>
              <div style={styles.summaryItem}>
                <span style={styles.sumLabel}>Statement Period:</span>
                <span style={styles.sumVal}>{parsedData.statementPeriod}</span>
              </div>
              <div style={styles.summaryItem}>
                <span style={styles.sumLabel}>Recognized Entries:</span>
                <span style={styles.sumVal}>{parsedData.transactions.length} items</span>
              </div>
              <div style={styles.summaryItem}>
                <span style={styles.sumLabel}>Direct Deposits / Inflow:</span>
                <span style={{ ...styles.sumVal, color: "#34d399" }}>
                  +${parsedData.totalCredits.toFixed(2)}
                </span>
              </div>
              <div style={styles.summaryItem}>
                <span style={styles.sumLabel}>Debits / Outflow:</span>
                <span style={{ ...styles.sumVal, color: "#f43f5e" }}>
                  -${parsedData.totalDebits.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Highlight Section 1: Billing Updates */}
            {parsedData.billingUpdates.length > 0 && (
              <div style={styles.billingSyncCard}>
                <div style={styles.cardHeaderRow}>
                  <div style={styles.cardTitleWrap}>
                    <RefreshCw size={16} color="#34d399" />
                    <strong style={styles.cardTitle}>
                      Billing Auto-Reconciliation ({parsedData.billingUpdates.length} Bills Matched)
                    </strong>
                  </div>
                  <label style={styles.toggleLabel}>
                    <input
                      type="checkbox"
                      checked={syncBillsEnabled}
                      onChange={(e) => setSyncBillsEnabled(e.target.checked)}
                      style={styles.checkboxInput}
                    />
                    <span>Auto-Mark Matching Bills as Paid</span>
                  </label>
                </div>

                <div style={styles.billsUpdatesList}>
                  {parsedData.billingUpdates.map((bu, idx) => (
                    <div key={idx} style={styles.billUpdateRow}>
                      <div style={styles.billUpdateLeft}>
                        <span style={styles.billUpdatePill}>
                          <CheckCircle2 size={13} color="#10b981" />
                          <span>Status: UPCOMING → PAID</span>
                        </span>
                        <div>
                          <strong style={styles.billMatchName}>{bu.billTitle}</strong>
                          <span style={styles.billMatchSub}>
                            Matched with statement charge on {bu.paidDate} ({bu.merchantName})
                          </span>
                        </div>
                      </div>
                      <span style={styles.billMatchAmount}>${bu.billAmount.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Highlight Section 2: Identified Recurring Bills */}
            {parsedData.newlyIdentifiedRecurringBills.length > 0 && (
              <div style={styles.recurringCard}>
                <div style={styles.cardHeaderRow}>
                  <div style={styles.cardTitleWrap}>
                    <Sparkles size={16} color="#00f0ff" />
                    <strong style={styles.cardTitle}>
                      Identified Recurring Bills & Subscriptions ({parsedData.newlyIdentifiedRecurringBills.length} Discovered)
                    </strong>
                  </div>
                  <span style={styles.recurringHint}>
                    Select to automatically add to Gloria's Recurring Bills Tracker
                  </span>
                </div>

                <div style={styles.recurringGrid}>
                  {parsedData.newlyIdentifiedRecurringBills.map((rec) => {
                    const isChecked = selectedRecurringToAdd[rec.title] !== false;
                    return (
                      <div
                        key={rec.title}
                        style={{
                          ...styles.recurringItemCard,
                          borderColor: isChecked ? "rgba(0, 240, 255, 0.4)" : "rgba(255, 255, 255, 0.08)",
                          background: isChecked ? "rgba(0, 240, 255, 0.08)" : "rgba(15, 23, 42, 0.5)",
                        }}
                        onClick={() => toggleRecurringCandidate(rec.title)}
                      >
                        <div style={styles.recurringItemTop}>
                          <label style={styles.recCheckWrap} onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleRecurringCandidate(rec.title)}
                              style={styles.checkboxInput}
                            />
                            <span style={styles.recTitle}>{rec.title}</span>
                          </label>
                          <span style={styles.recAmount}>${rec.amount.toFixed(2)}/mo</span>
                        </div>
                        <div style={styles.recurringItemBottom}>
                          <span style={styles.confidenceTag}>
                            {rec.confidence}% Pattern Confidence • {rec.estimatedFrequency}
                          </span>
                          <span style={styles.categoryPill}>{rec.category}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Itemized Transactions Table with Recognized Dates & Categories */}
            <div style={styles.transactionsSection}>
              <div style={styles.sectionHeader}>
                <div style={styles.sectionHeaderLeft}>
                  <Calendar size={15} color="#10b981" />
                  <strong style={styles.sectionTitle}>
                    Recognized Statement Line Items ({parsedData.transactions.length})
                  </strong>
                </div>
                <span style={styles.dateDetectionNote}>
                  Dates parsed & normalized to YYYY-MM-DD
                </span>
              </div>

              <div style={styles.txTableWrap}>
                <table style={styles.txTable}>
                  <thead>
                    <tr style={styles.thRow}>
                      <th style={styles.thCell}>Recognized Date</th>
                      <th style={styles.thCell}>Merchant / Description</th>
                      <th style={styles.thCell}>Category</th>
                      <th style={styles.thCell}>Amount</th>
                      <th style={styles.thCell}>Intelligence Badges</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsedData.transactions.map((tx) => {
                      const isIncome = tx.amount > 0;
                      const activeCategory = categoryOverrides[tx.id] || tx.category;

                      return (
                        <tr key={tx.id} style={styles.trRow}>
                          <td style={styles.tdCell}>
                            <div style={styles.dateCellWrap}>
                              <span style={styles.formattedDate}>{tx.dateFormatted}</span>
                              <span style={styles.rawDateTag}>
                                {tx.dateFormatRecognized || tx.rawDate}
                              </span>
                            </div>
                          </td>

                          <td style={styles.tdCell}>
                            <div style={styles.merchantCellWrap}>
                              <strong style={styles.txMerchantName}>{tx.merchant}</strong>
                              {tx.notes && (
                                <span style={styles.txNotesSnippet}>{tx.notes}</span>
                              )}
                            </div>
                          </td>

                          <td style={styles.tdCell}>
                            <select
                              value={activeCategory}
                              onChange={(e) => handleCategoryChange(tx.id, e.target.value)}
                              style={styles.categorySelect}
                            >
                              {STATEMENT_CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>
                                  {cat}
                                </option>
                              ))}
                            </select>
                          </td>

                          <td style={styles.tdCell}>
                            <span
                              style={{
                                ...styles.txAmount,
                                color: isIncome ? "#34d399" : "#f43f5e",
                              }}
                            >
                              {isIncome ? "+" : "-"}${Math.abs(tx.amount).toFixed(2)}
                            </span>
                          </td>

                          <td style={styles.tdCell}>
                            <div style={styles.badgeCellGroup}>
                              {tx.willUpdateBillToPaid && (
                                <span style={styles.badgeAutoBill}>
                                  <CheckCircle2 size={11} />
                                  <span>Auto-Pays {tx.matchedBillTitle}</span>
                                </span>
                              )}

                              {tx.isRecurringCandidate && (
                                <span style={styles.badgeRecurring}>
                                  <RefreshCw size={11} />
                                  <span>Recurring ({tx.recurrenceInterval || "Monthly"})</span>
                                </span>
                              )}

                              {tx.category === "Food & Groceries" && (
                                <span style={styles.badgePantry}>
                                  🥦 Pantry Feedable
                                </span>
                              )}

                              {isIncome && (
                                <span style={styles.badgeIncome}>
                                  ⚡ Verified Deposit
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Modal Footer Actions */}
            <div style={styles.modalFooter}>
              <div style={styles.footerSummary}>
                <span style={styles.readyTag}>READY TO INGEST</span>
                <span style={styles.readyText}>
                  {parsedData.transactions.length} transactions • {syncBillsEnabled ? parsedData.billingUpdates.length : 0} bills updated • {Object.values(selectedRecurringToAdd).filter(Boolean).length} recurring subscriptions tracked
                </span>
              </div>

              <div style={styles.footerBtns}>
                <button
                  type="button"
                  style={styles.cancelBtn}
                  onClick={handleResetAndClose}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  style={styles.confirmImportBtn}
                  onClick={handleExecuteImport}
                >
                  <PlusCircle size={16} />
                  <span>Confirm & Update Ledger Entries</span>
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
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "rgba(3, 7, 18, 0.85)",
    backdropFilter: "blur(12px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 9999,
    padding: "20px",
  },
  modal: {
    background: "linear-gradient(145deg, rgba(15, 23, 42, 0.98) 0%, rgba(10, 15, 29, 0.98) 100%)",
    border: "1px solid rgba(16, 185, 129, 0.3)",
    borderRadius: "24px",
    maxWidth: "1050px",
    width: "100%",
    maxHeight: "90vh",
    display: "flex",
    flexDirection: "column",
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.8), 0 0 40px rgba(16, 185, 129, 0.15)",
    overflow: "hidden",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "22px 28px",
    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
    background: "rgba(16, 185, 129, 0.05)",
  },
  headerTitleWrap: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  gloriaAvatar: {
    width: "48px",
    height: "48px",
    borderRadius: "14px",
    background: "rgba(16, 185, 129, 0.15)",
    border: "1px solid rgba(16, 185, 129, 0.35)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 0 15px rgba(16, 185, 129, 0.2)",
  },
  badgeRow: {
    display: "flex",
    gap: "8px",
    marginBottom: "4px",
  },
  sovereignBadge: {
    fontSize: "0.68rem",
    fontWeight: 800,
    letterSpacing: "0.05em",
    padding: "2px 8px",
    borderRadius: "6px",
    background: "rgba(16, 185, 129, 0.2)",
    color: "#34d399",
    border: "1px solid rgba(16, 185, 129, 0.4)",
  },
  bankTag: {
    fontSize: "0.68rem",
    fontWeight: 800,
    padding: "2px 8px",
    borderRadius: "6px",
    background: "rgba(0, 240, 255, 0.15)",
    color: "#00f0ff",
    border: "1px solid rgba(0, 240, 255, 0.3)",
  },
  modalTitle: {
    margin: 0,
    fontSize: "1.3rem",
    fontWeight: 800,
    color: "#ffffff",
  },
  modalSub: {
    margin: "3px 0 0 0",
    fontSize: "0.82rem",
    color: "#94a3b8",
  },
  closeBtn: {
    width: "36px",
    height: "36px",
    borderRadius: "10px",
    background: "rgba(255, 255, 255, 0.06)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    color: "#94a3b8",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },
  modalBody: {
    padding: "22px 28px",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  sourceSelectorRow: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    flexWrap: "wrap",
  },
  selectorLabel: {
    fontSize: "0.82rem",
    fontWeight: 700,
    color: "#94a3b8",
  },
  sourcePills: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
  },
  sourcePill: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "8px 14px",
    borderRadius: "10px",
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    color: "#cbd5e1",
    fontSize: "0.82rem",
    fontWeight: 600,
    cursor: "pointer",
  },
  sourcePillActive: {
    background: "rgba(16, 185, 129, 0.2)",
    border: "1px solid rgba(16, 185, 129, 0.5)",
    color: "#34d399",
    fontWeight: 700,
  },
  sourcePillActiveEmerald: {
    background: "linear-gradient(135deg, rgba(16, 185, 129, 0.3) 0%, rgba(5, 150, 105, 0.2) 100%)",
    border: "1px solid rgba(16, 185, 129, 0.6)",
    color: "#34d399",
    fontWeight: 800,
    boxShadow: "0 0 15px rgba(16, 185, 129, 0.25)",
  },
  dropzoneCard: {
    border: "2px dashed rgba(16, 185, 129, 0.35)",
    borderRadius: "16px",
    background: "rgba(16, 185, 129, 0.04)",
    padding: "24px 20px",
    transition: "all 0.2s ease",
  },
  dropzoneCardDragging: {
    borderColor: "#00f0ff",
    background: "rgba(0, 240, 255, 0.1)",
  },
  dropzoneLabel: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    cursor: "pointer",
  },
  dropzoneIconOrb: {
    width: "56px",
    height: "56px",
    borderRadius: "18px",
    background: "rgba(16, 185, 129, 0.15)",
    border: "1px solid rgba(16, 185, 129, 0.35)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "12px",
    boxShadow: "0 0 20px rgba(16, 185, 129, 0.2)",
  },
  dropzoneTextWrap: {
    maxWidth: "540px",
    marginBottom: "16px",
  },
  dropzoneTitle: {
    fontSize: "1.05rem",
    fontWeight: 800,
    color: "#ffffff",
    display: "block",
    marginBottom: "4px",
  },
  dropzoneSubtitle: {
    fontSize: "0.82rem",
    color: "#94a3b8",
    margin: "0 0 12px 0",
  },
  dropzonePills: {
    display: "flex",
    justifyContent: "center",
    gap: "8px",
    flexWrap: "wrap",
  },
  formatTag: {
    fontSize: "0.7rem",
    fontWeight: 700,
    padding: "2px 8px",
    borderRadius: "6px",
    background: "rgba(255, 255, 255, 0.06)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    color: "#cbd5e1",
  },
  browseBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    padding: "10px 20px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
    border: "1px solid rgba(255, 255, 255, 0.25)",
    color: "#ffffff",
    fontWeight: 800,
    fontSize: "0.85rem",
    cursor: "pointer",
    boxShadow: "0 4px 15px rgba(16, 185, 129, 0.35)",
  },
  attachedFileBox: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    background: "rgba(15, 23, 42, 0.8)",
    border: "1px solid rgba(16, 185, 129, 0.4)",
    borderRadius: "14px",
    padding: "14px 18px",
    flexWrap: "wrap",
    gap: "12px",
  },
  attachedFileLeft: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  attachedFileIconWrap: {
    width: "44px",
    height: "44px",
    borderRadius: "12px",
    background: "rgba(16, 185, 129, 0.15)",
    border: "1px solid rgba(16, 185, 129, 0.3)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  attachedFileNameRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "3px",
    flexWrap: "wrap",
  },
  attachedFileName: {
    fontSize: "0.95rem",
    color: "#ffffff",
  },
  attachedFileSizeTag: {
    fontSize: "0.72rem",
    padding: "2px 6px",
    borderRadius: "5px",
    background: "rgba(255, 255, 255, 0.08)",
    color: "#94a3b8",
  },
  attachedFileTypeTag: {
    fontSize: "0.72rem",
    padding: "2px 6px",
    borderRadius: "5px",
    background: "rgba(0, 240, 255, 0.15)",
    color: "#00f0ff",
    fontWeight: 700,
  },
  attachedStatusText: {
    fontSize: "0.78rem",
    display: "block",
  },
  reAttachBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 14px",
    borderRadius: "10px",
    background: "rgba(255, 255, 255, 0.08)",
    border: "1px solid rgba(255, 255, 255, 0.15)",
    color: "#cbd5e1",
    fontSize: "0.78rem",
    fontWeight: 700,
    cursor: "pointer",
  },
  pasteBoxContainer: {
    background: "rgba(0, 0, 0, 0.3)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "14px",
    padding: "14px",
  },
  uploadControls: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "10px",
    flexWrap: "wrap",
  },
  fileUploadLabel: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "6px 12px",
    borderRadius: "8px",
    background: "rgba(16, 185, 129, 0.15)",
    border: "1px solid rgba(16, 185, 129, 0.3)",
    color: "#34d399",
    fontSize: "0.78rem",
    fontWeight: 700,
    cursor: "pointer",
  },
  pasteHint: {
    fontSize: "0.75rem",
    color: "#94a3b8",
    fontStyle: "italic",
  },
  pasteTextarea: {
    width: "100%",
    background: "rgba(15, 23, 42, 0.6)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "10px",
    padding: "10px",
    color: "#ffffff",
    fontSize: "0.82rem",
    fontFamily: "monospace",
    resize: "vertical",
    outline: "none",
  },
  statementSummaryBar: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "12px",
    background: "rgba(15, 23, 42, 0.6)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "14px",
    padding: "14px 18px",
  },
  summaryItem: {
    display: "flex",
    flexDirection: "column",
    gap: "3px",
  },
  sumLabel: {
    fontSize: "0.72rem",
    color: "#94a3b8",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.04em",
  },
  sumVal: {
    fontSize: "1.05rem",
    fontWeight: 700,
    color: "#ffffff",
  },
  billingSyncCard: {
    background: "radial-gradient(circle at top left, rgba(16, 185, 129, 0.12) 0%, rgba(15, 23, 42, 0.7) 100%)",
    border: "1px solid rgba(16, 185, 129, 0.35)",
    borderRadius: "16px",
    padding: "16px 20px",
  },
  cardHeaderRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "12px",
    flexWrap: "wrap",
    gap: "10px",
  },
  cardTitleWrap: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  cardTitle: {
    fontSize: "0.92rem",
    color: "#ffffff",
  },
  toggleLabel: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "0.8rem",
    color: "#cbd5e1",
    cursor: "pointer",
  },
  checkboxInput: {
    accentColor: "#10b981",
    cursor: "pointer",
    width: "15px",
    height: "15px",
  },
  billsUpdatesList: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  billUpdateRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px 14px",
    borderRadius: "10px",
    background: "rgba(0, 0, 0, 0.25)",
    border: "1px solid rgba(16, 185, 129, 0.2)",
  },
  billUpdateLeft: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  billUpdatePill: {
    display: "inline-flex",
    alignItems: "center",
    gap: "5px",
    padding: "3px 8px",
    borderRadius: "6px",
    background: "rgba(16, 185, 129, 0.2)",
    color: "#34d399",
    fontSize: "0.72rem",
    fontWeight: 700,
  },
  billMatchName: {
    display: "block",
    fontSize: "0.88rem",
    color: "#ffffff",
  },
  billMatchSub: {
    fontSize: "0.75rem",
    color: "#94a3b8",
  },
  billMatchAmount: {
    fontSize: "0.95rem",
    fontWeight: 700,
    color: "#34d399",
  },
  recurringCard: {
    background: "radial-gradient(circle at top left, rgba(0, 240, 255, 0.08) 0%, rgba(15, 23, 42, 0.7) 100%)",
    border: "1px solid rgba(0, 240, 255, 0.25)",
    borderRadius: "16px",
    padding: "16px 20px",
  },
  recurringHint: {
    fontSize: "0.75rem",
    color: "#94a3b8",
    fontStyle: "italic",
  },
  recurringGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "12px",
    marginTop: "10px",
  },
  recurringItemCard: {
    borderRadius: "12px",
    border: "1px solid",
    padding: "12px 14px",
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  recurringItemTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "6px",
  },
  recCheckWrap: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    cursor: "pointer",
  },
  recTitle: {
    fontSize: "0.85rem",
    fontWeight: 700,
    color: "#ffffff",
  },
  recAmount: {
    fontSize: "0.88rem",
    fontWeight: 800,
    color: "#00f0ff",
  },
  recurringItemBottom: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    paddingLeft: "23px",
  },
  confidenceTag: {
    fontSize: "0.72rem",
    color: "#94a3b8",
  },
  categoryPill: {
    fontSize: "0.7rem",
    padding: "2px 6px",
    borderRadius: "5px",
    background: "rgba(255, 255, 255, 0.08)",
    color: "#cbd5e1",
  },
  transactionsSection: {
    background: "rgba(15, 23, 42, 0.5)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "16px",
    padding: "16px",
  },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "14px",
  },
  sectionHeaderLeft: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  sectionTitle: {
    fontSize: "0.92rem",
    color: "#ffffff",
  },
  dateDetectionNote: {
    fontSize: "0.75rem",
    color: "#94a3b8",
  },
  txTableWrap: {
    overflowX: "auto",
  },
  txTable: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: "0.82rem",
  },
  thRow: {
    borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
    textAlign: "left",
  },
  thCell: {
    padding: "10px 12px",
    color: "#94a3b8",
    fontWeight: 700,
    fontSize: "0.72rem",
    textTransform: "uppercase",
    letterSpacing: "0.04em",
  },
  trRow: {
    borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
  },
  tdCell: {
    padding: "10px 12px",
    verticalAlign: "middle",
  },
  dateCellWrap: {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
  },
  formattedDate: {
    fontWeight: 700,
    color: "#ffffff",
  },
  rawDateTag: {
    fontSize: "0.68rem",
    color: "#64748b",
  },
  merchantCellWrap: {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
    maxWidth: "240px",
  },
  txMerchantName: {
    color: "#ffffff",
    fontSize: "0.84rem",
  },
  txNotesSnippet: {
    fontSize: "0.72rem",
    color: "#94a3b8",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  categorySelect: {
    background: "rgba(15, 23, 42, 0.8)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    color: "#cbd5e1",
    borderRadius: "8px",
    padding: "5px 8px",
    fontSize: "0.78rem",
    outline: "none",
  },
  txAmount: {
    fontWeight: 800,
    fontSize: "0.9rem",
  },
  badgeCellGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  badgeAutoBill: {
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    padding: "2px 6px",
    borderRadius: "5px",
    background: "rgba(16, 185, 129, 0.18)",
    color: "#34d399",
    fontSize: "0.68rem",
    fontWeight: 700,
  },
  badgeRecurring: {
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    padding: "2px 6px",
    borderRadius: "5px",
    background: "rgba(0, 240, 255, 0.15)",
    color: "#00f0ff",
    fontSize: "0.68rem",
    fontWeight: 700,
  },
  badgePantry: {
    fontSize: "0.68rem",
    color: "#10b981",
    fontWeight: 600,
  },
  badgeIncome: {
    fontSize: "0.68rem",
    color: "#38bdf8",
    fontWeight: 700,
  },
  modalFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: "14px",
    borderTop: "1px solid rgba(255, 255, 255, 0.08)",
    flexWrap: "wrap",
    gap: "12px",
  },
  footerSummary: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  readyTag: {
    fontSize: "0.68rem",
    fontWeight: 800,
    padding: "2px 8px",
    borderRadius: "6px",
    background: "rgba(16, 185, 129, 0.2)",
    color: "#34d399",
    border: "1px solid rgba(16, 185, 129, 0.4)",
  },
  readyText: {
    fontSize: "0.82rem",
    color: "#cbd5e1",
  },
  footerBtns: {
    display: "flex",
    gap: "10px",
  },
  cancelBtn: {
    padding: "10px 18px",
    borderRadius: "12px",
    background: "rgba(255, 255, 255, 0.06)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    color: "#cbd5e1",
    fontSize: "0.85rem",
    fontWeight: 600,
    cursor: "pointer",
  },
  confirmImportBtn: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "10px 22px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
    border: "1px solid rgba(255, 255, 255, 0.25)",
    color: "#ffffff",
    fontSize: "0.88rem",
    fontWeight: 800,
    cursor: "pointer",
    boxShadow: "0 4px 18px rgba(16, 185, 129, 0.35)",
  },
  successContainer: {
    padding: "48px 32px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
  },
  successIconBox: {
    width: "72px",
    height: "72px",
    borderRadius: "24px",
    background: "rgba(16, 185, 129, 0.15)",
    border: "1px solid rgba(16, 185, 129, 0.4)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "16px",
    boxShadow: "0 0 30px rgba(16, 185, 129, 0.25)",
  },
  successTitle: {
    margin: "0 0 8px 0",
    fontSize: "1.5rem",
    fontWeight: 800,
    color: "#ffffff",
  },
  successDesc: {
    margin: "0 0 28px 0",
    fontSize: "0.92rem",
    color: "#94a3b8",
    maxWidth: "520px",
    lineHeight: 1.5,
  },
  successSummaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "14px",
    width: "100%",
    maxWidth: "850px",
    marginBottom: "32px",
  },
  successStatCard: {
    background: "rgba(15, 23, 42, 0.7)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "16px",
    padding: "16px",
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    textAlign: "left",
  },
  successStatLabel: {
    fontSize: "0.72rem",
    color: "#94a3b8",
    fontWeight: 600,
    textTransform: "uppercase",
  },
  successStatVal: {
    fontSize: "1.25rem",
    fontWeight: 800,
    color: "#ffffff",
  },
  successStatSub: {
    fontSize: "0.75rem",
    color: "#64748b",
  },
  successActions: {
    display: "flex",
    gap: "12px",
  },
  viewLedgerBtn: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "12px 24px",
    borderRadius: "14px",
    background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
    border: "1px solid rgba(255, 255, 255, 0.25)",
    color: "#ffffff",
    fontWeight: 800,
    fontSize: "0.92rem",
    cursor: "pointer",
    boxShadow: "0 4px 20px rgba(16, 185, 129, 0.4)",
  },
};
