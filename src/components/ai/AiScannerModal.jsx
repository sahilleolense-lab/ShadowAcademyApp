import React, { useState, useRef, useEffect } from "react";
import { useApp } from "../../context/AppContext";
import { AiScannerService } from "../../services/aiScannerService";
import { sound } from "../../utils/audio";
import {
  ScanLine,
  X,
  UploadCloud,
  FileText,
  Receipt,
  Camera,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowRight,
  Key,
  ShieldCheck,
  Plus,
  RefreshCw,
} from "lucide-react";

export default function AiScannerModal() {
  const {
    isScannerOpen,
    setIsScannerOpen,
    scannerInitialTask,
    addTransaction,
    toggleTask,
    recordScannedDoc,
    geminiApiKey,
    setGeminiApiKey,
    todayTasks,
    importBankStatementTransactions,
    importGloriaStatementExecution,
    autoFeedReceiptLineItemsToPantry,
  } = useApp();

  const [scanType, setScanType] = useState("bank-statement");
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [apiKeyDraft, setApiKeyDraft] = useState(geminiApiKey);
  const [importedSuccess, setImportedSuccess] = useState(false);

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (scannerInitialTask) {
      setScanType("task-proof");
      setSelectedTask(scannerInitialTask);
    } else {
      setSelectedTask(todayTasks[0] || null);
    }
  }, [scannerInitialTask, todayTasks]);

  if (!isScannerOpen) return null;

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    setErrorMsg(null);
    setScanResult(null);
    setImportedSuccess(false);

    // Create preview
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => setFilePreview(reader.result);
      reader.readAsDataURL(file);
    } else {
      setFilePreview(null);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setSelectedFile(file);
      setErrorMsg(null);
      setScanResult(null);
      setImportedSuccess(false);

      if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = () => setFilePreview(reader.result);
        reader.readAsDataURL(file);
      }
    }
  };

  const handleStartScan = async () => {
    if (!selectedFile) {
      setErrorMsg("Please upload or take a picture of a document first.");
      return;
    }

    setIsScanning(true);
    setErrorMsg(null);
    sound.playLaserScan();

    try {
      const result = await AiScannerService.scanFile(selectedFile, scanType, {
        apiKey: geminiApiKey,
        targetTask: selectedTask,
      });

      setScanResult(result);
      recordScannedDoc(result);
      sound.playCoins();
    } catch (err) {
      setErrorMsg(err.message || "Scanning failed. Please try again.");
    } finally {
      setIsScanning(false);
    }
  };

  // 1-Click Auto-Import Action
  const handleAutoImport = () => {
    if (!scanResult) return;

    if (scanType === "bank-statement" && scanResult.transactions) {
      const isGloria =
        scanResult.accountHolder?.includes("Gloria") ||
        scanResult.institution?.includes("Capital One") ||
        scanResult.accountName?.includes("Gloria");

      if (isGloria && importGloriaStatementExecution) {
        importGloriaStatementExecution({
          transactions: scanResult.transactions,
          billingUpdates: [
            { billId: "bill-5", billTitle: "Equinox & Wellness Sanctuary", billAmount: 160.0, paidDate: "2026-11-07" },
            { billId: "bill-6", billTitle: "Family Health & Dental Insurance", billAmount: 320.0, paidDate: "2026-11-03" },
          ],
          newBillsToAdd: [
            { title: "Calm Meditation & Sleep App", category: "Health", amount: 14.99, provider: "Calm App", suggestedDueDate: "2026-11-06" },
            { title: "Somatic Movement Studio Space Rental", category: "Housing", amount: 450.00, provider: "Studio Rental", suggestedDueDate: "2026-11-02" },
          ],
          statementFilename: `${scanResult.institution || "CapitalOne"}_Gloria_Statement.pdf`,
        });
      } else {
        importBankStatementTransactions(
          scanResult.transactions,
          `${scanResult.institution || "Bank"}_Statement.pdf`
        );
      }
      setImportedSuccess(true);
    } else if (scanType === "bill") {
      addTransaction({
        date: scanResult.dueDate || new Date().toISOString().split("T")[0],
        merchant: scanResult.provider || scanResult.billTitle,
        category: scanResult.category || "Utilities",
        amount: -Math.abs(scanResult.amountOwed),
        type: "expense",
        scannedFrom: "bill",
        reconciliationStatus: "reconciled",
        matchedReceiptName: `${scanResult.provider || "Utility"} Invoice`,
        notes: `AI Bill Import (${scanResult.billTitle})`,
      });
      setImportedSuccess(true);
    } else if (scanType === "food-receipt") {
      const createdTx = addTransaction({
        date: scanResult.date,
        merchant: scanResult.storeName,
        category: "Food & Groceries",
        amount: -Math.abs(scanResult.totalAmount),
        type: "expense",
        scannedFrom: "food-receipt",
        reconciliationStatus: "reconciled",
        matchedReceiptName: `${scanResult.storeName} Receipt Photo`,
        lineItems: scanResult.items || [],
        notes: `AI Receipt: ${scanResult.items?.length || 0} items logged`,
      });

      // Auto-feed extracted products directly to Environmental Living Pantry!
      if (scanResult.items && scanResult.items.length > 0) {
        autoFeedReceiptLineItemsToPantry(
          scanResult.items,
          `${scanResult.storeName} Receipt`,
          createdTx?.id
        );
      }
      setImportedSuccess(true);
    } else if (scanType === "task-proof" && selectedTask) {
      toggleTask(selectedTask.id);
      setImportedSuccess(true);
    }
  };

  const saveApiKey = () => {
    setGeminiApiKey(apiKeyDraft);
    setShowKeyInput(false);
    sound.playClick();
  };

  return (
    <div style={styles.backdrop} onClick={() => setIsScannerOpen(false)}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerTitleWrap}>
            <div style={styles.iconBadge}>
              <ScanLine size={20} color="#00f0ff" />
            </div>
            <div>
              <div style={styles.titleRow}>
                <h2 style={styles.title}>AI Multimodal Scanner</h2>
                <span style={styles.aiBadge}>
                  <Sparkles size={11} /> GEMINI VISION READY
                </span>
              </div>
              <p style={styles.subtitle}>
                Scan bank statements, bills, food receipts, or verify completed tasks with AI
              </p>
            </div>
          </div>
          <button style={styles.closeBtn} onClick={() => setIsScannerOpen(false)}>
            <X size={18} />
          </button>
        </div>

        {/* Scan Type Tabs */}
        <div style={styles.typeTabs}>
          {[
            { id: "bank-statement", label: "Bank Statement", icon: FileText },
            { id: "bill", label: "Bill / Utility", icon: Receipt },
            { id: "food-receipt", label: "Food & Groceries", icon: Camera },
            { id: "task-proof", label: "Task Photo Proof", icon: CheckCircle2 },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = scanType === tab.id;
            return (
              <button
                key={tab.id}
                style={{
                  ...styles.tabBtn,
                  ...(isActive ? styles.tabBtnActive : {}),
                }}
                onClick={() => {
                  setScanType(tab.id);
                  setScanResult(null);
                  setErrorMsg(null);
                  setImportedSuccess(false);
                  sound.playClick();
                }}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Task selector if in task-proof mode */}
        {scanType === "task-proof" && (
          <div style={styles.taskPickerRow}>
            <span style={styles.taskPickerLabel}>Target Quest to Verify:</span>
            <select
              style={styles.taskSelect}
              value={selectedTask?.id || ""}
              onChange={(e) => {
                const found = todayTasks.find((t) => t.id === e.target.value);
                setSelectedTask(found || null);
              }}
            >
              {todayTasks.map((t) => (
                <option key={t.id} value={t.id}>
                  [{t.sphereId.toUpperCase()}] {t.title}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Upload Drop Zone */}
        <div
          style={{
            ...styles.dropZone,
            ...(selectedFile ? styles.dropZoneLoaded : {}),
          }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,application/pdf"
            style={{ display: "none" }}
            onChange={handleFileSelect}
          />

          {filePreview ? (
            <div style={styles.previewContainer}>
              <img src={filePreview} alt="Upload preview" style={styles.previewImg} />
              <div style={styles.filePill}>
                <span>{selectedFile.name}</span>
                <span style={styles.fileSize}>({(selectedFile.size / 1024).toFixed(1)} KB)</span>
              </div>
            </div>
          ) : selectedFile ? (
            <div style={styles.fileInfoBox}>
              <FileText size={36} color="#00f0ff" />
              <span style={styles.fileName}>{selectedFile.name}</span>
              <span style={styles.fileSize}>Ready for AI OCR & Vision parsing</span>
            </div>
          ) : (
            <div style={styles.emptyDropContent}>
              <UploadCloud size={38} color="#a855f7" />
              <p style={styles.dropMainText}>Drop bank statement PDF, bill photo, or receipt here</p>
              <p style={styles.dropSubText}>or click to browse local files / capture with camera</p>
            </div>
          )}
        </div>

        {errorMsg && (
          <div style={styles.errorBanner}>
            <AlertCircle size={16} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Action Button */}
        <div style={styles.actionBtnRow}>
          <button
            style={{
              ...styles.scanActionBtn,
              ...(isScanning ? styles.scanActionBtnBusy : {}),
            }}
            onClick={handleStartScan}
            disabled={isScanning || !selectedFile}
          >
            {isScanning ? (
              <>
                <RefreshCw size={16} className="animate-spin" />
                <span>AI Vision Neural Analysis in Progress...</span>
              </>
            ) : (
              <>
                <ScanLine size={16} />
                <span>Analyze with AI Vision</span>
              </>
            )}
          </button>
        </div>

        {/* AI Scan Results Output Card */}
        {scanResult && (
          <div style={styles.resultsCard}>
            <div style={styles.resultsHeader}>
              <div style={styles.verifiedBadge}>
                <CheckCircle2 size={16} color="#10b981" />
                <span>AI Analysis Extracted Successfully</span>
              </div>
              <span style={styles.scanTimestamp}>
                {scanResult.isLiveAi ? "⚡ Live Gemini Multimodal" : "🤖 Smart Neural Parser"}
              </span>
            </div>

            <p style={styles.aiSummaryText}>{scanResult.aiSummary}</p>

            {/* Bank Statement Data View */}
            {scanType === "bank-statement" && (
              <div style={styles.dataGrid}>
                <div style={styles.dataStat}>
                  <span style={styles.dataStatLabel}>Institution</span>
                  <span style={styles.dataStatValue}>{scanResult.institution}</span>
                </div>
                <div style={styles.dataStat}>
                  <span style={styles.dataStatLabel}>Ending Balance</span>
                  <span style={{ ...styles.dataStatValue, color: "#10b981" }}>
                    ${scanResult.endingBalance?.toFixed(2)}
                  </span>
                </div>
                <div style={styles.dataStat}>
                  <span style={styles.dataStatLabel}>Detected Spend</span>
                  <span style={{ ...styles.dataStatValue, color: "#ef4444" }}>
                    -${scanResult.totalSpend?.toFixed(2)}
                  </span>
                </div>
                <div style={styles.dataStat}>
                  <span style={styles.dataStatLabel}>Transactions Found</span>
                  <span style={styles.dataStatValue}>
                    {scanResult.transactions?.length || 0} items
                  </span>
                </div>
              </div>
            )}

            {/* Bill Data View */}
            {scanType === "bill" && (
              <div style={styles.dataGrid}>
                <div style={styles.dataStat}>
                  <span style={styles.dataStatLabel}>Provider</span>
                  <span style={styles.dataStatValue}>{scanResult.provider}</span>
                </div>
                <div style={styles.dataStat}>
                  <span style={styles.dataStatLabel}>Amount Owed</span>
                  <span style={{ ...styles.dataStatValue, color: "#f59e0b" }}>
                    ${scanResult.amountOwed?.toFixed(2)}
                  </span>
                </div>
                <div style={styles.dataStat}>
                  <span style={styles.dataStatLabel}>Due Date</span>
                  <span style={styles.dataStatValue}>{scanResult.dueDate}</span>
                </div>
                <div style={styles.dataStat}>
                  <span style={styles.dataStatLabel}>Category</span>
                  <span style={styles.dataStatValue}>{scanResult.category}</span>
                </div>
              </div>
            )}

            {/* Food Receipt Data View */}
            {scanType === "food-receipt" && (
              <div>
                <div style={styles.dataGrid}>
                  <div style={styles.dataStat}>
                    <span style={styles.dataStatLabel}>Merchant</span>
                    <span style={styles.dataStatValue}>{scanResult.storeName}</span>
                  </div>
                  <div style={styles.dataStat}>
                    <span style={styles.dataStatLabel}>Total Billed</span>
                    <span style={{ ...styles.dataStatValue, color: "#10b981" }}>
                      ${scanResult.totalAmount?.toFixed(2)}
                    </span>
                  </div>
                  <div style={styles.dataStat}>
                    <span style={styles.dataStatLabel}>Health Rating</span>
                    <span style={{ ...styles.dataStatValue, color: "#00f0ff" }}>
                      {scanResult.healthScore}/100
                    </span>
                  </div>
                </div>
                {scanResult.items && (
                  <div style={styles.itemList}>
                    {scanResult.items.slice(0, 4).map((item, idx) => (
                      <div key={idx} style={styles.itemRow}>
                        <span>{item.name}</span>
                        <span style={{ fontWeight: 600 }}>${item.price.toFixed(2)}</span>
                      </div>
                    ))}
                    {scanResult.items.length > 4 && (
                      <div style={styles.moreItemsText}>
                        + {scanResult.items.length - 4} additional grocery items
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Task Proof Data View */}
            {scanType === "task-proof" && (
              <div style={styles.taskProofCard}>
                <div style={styles.confidenceRow}>
                  <span style={styles.confidenceLabel}>Authenticity Confidence:</span>
                  <span style={styles.confidenceValue}>{scanResult.confidenceScore}%</span>
                </div>
                <p style={styles.critiqueText}>"{scanResult.critique}"</p>
                <div style={styles.bonusXpPill}>
                  <Sparkles size={13} color="#f59e0b" /> +{scanResult.bonusXp} Bonus XP Awarded
                </div>
              </div>
            )}

            {/* 1-Click Auto Import Button */}
            <div style={styles.importRow}>
              {importedSuccess ? (
                <div style={styles.importedPill}>
                  <CheckCircle2 size={16} /> Data Successfully Synced to Your Life OS
                </div>
              ) : (
                <button style={styles.autoImportBtn} onClick={handleAutoImport}>
                  <span>Auto-Import to Shadow Academy</span>
                  <ArrowRight size={16} />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Gemini API Key Configuration Section */}
        <div style={styles.apiKeySection}>
          <button
            style={styles.keyToggleBtn}
            onClick={() => setShowKeyInput(!showKeyInput)}
          >
            <Key size={14} color="#94a3b8" />
            <span>{geminiApiKey ? "Custom Gemini Key Configured" : "Add Custom Gemini API Key (Optional)"}</span>
          </button>

          {showKeyInput && (
            <div style={styles.keyInputRow}>
              <input
                type="password"
                placeholder="AIzaSy..."
                value={apiKeyDraft}
                onChange={(e) => setApiKeyDraft(e.target.value)}
                style={styles.keyInput}
              />
              <button style={styles.keySaveBtn} onClick={saveApiKey}>
                Save Key
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  backdrop: {
    position: "fixed",
    inset: 0,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    backdropFilter: "blur(8px)",
    zIndex: 100,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
  },
  modal: {
    backgroundColor: "#0b0f19",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    borderRadius: "24px",
    width: "100%",
    maxWidth: "680px",
    maxHeight: "90vh",
    overflowY: "auto",
    padding: "24px",
    boxShadow: "0 25px 60px -15px rgba(0, 0, 0, 0.8), 0 0 40px rgba(0, 240, 255, 0.15)",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
    paddingBottom: "16px",
    marginBottom: "18px",
  },
  headerTitleWrap: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  iconBadge: {
    width: "40px",
    height: "40px",
    borderRadius: "12px",
    background: "rgba(0, 240, 255, 0.12)",
    border: "1px solid rgba(0, 240, 255, 0.3)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  titleRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  title: {
    margin: 0,
    fontSize: "1.2rem",
    fontWeight: 700,
    color: "#ffffff",
  },
  aiBadge: {
    fontSize: "0.68rem",
    fontWeight: 800,
    padding: "2px 6px",
    borderRadius: "4px",
    background: "rgba(168, 85, 247, 0.2)",
    color: "#d8b4fe",
    display: "inline-flex",
    alignItems: "center",
    gap: "3px",
  },
  subtitle: {
    margin: 0,
    fontSize: "0.8rem",
    color: "#94a3b8",
  },
  closeBtn: {
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "10px",
    color: "#94a3b8",
    padding: "8px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  typeTabs: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
    gap: "8px",
    marginBottom: "16px",
  },
  tabBtn: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "6px",
    padding: "8px 12px",
    borderRadius: "10px",
    background: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    color: "#94a3b8",
    fontSize: "0.8rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  tabBtnActive: {
    background: "rgba(0, 240, 255, 0.12)",
    borderColor: "rgba(0, 240, 255, 0.4)",
    color: "#ffffff",
    boxShadow: "0 0 15px rgba(0, 240, 255, 0.2)",
  },
  taskPickerRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "10px 14px",
    borderRadius: "12px",
    background: "rgba(168, 85, 247, 0.08)",
    border: "1px solid rgba(168, 85, 247, 0.2)",
    marginBottom: "14px",
  },
  taskPickerLabel: {
    fontSize: "0.8rem",
    color: "#cbd5e1",
    fontWeight: 600,
    flexShrink: 0,
  },
  taskSelect: {
    flex: 1,
    background: "#090d16",
    border: "1px solid rgba(255, 255, 255, 0.15)",
    borderRadius: "8px",
    color: "#ffffff",
    padding: "6px 10px",
    fontSize: "0.82rem",
  },
  dropZone: {
    border: "2px dashed rgba(255, 255, 255, 0.15)",
    borderRadius: "16px",
    padding: "24px",
    textAlign: "center",
    cursor: "pointer",
    transition: "all 0.2s ease",
    background: "rgba(15, 23, 42, 0.4)",
  },
  dropZoneLoaded: {
    borderColor: "rgba(0, 240, 255, 0.4)",
    background: "rgba(0, 240, 255, 0.03)",
  },
  previewContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "10px",
  },
  previewImg: {
    maxHeight: "160px",
    maxWidth: "100%",
    borderRadius: "10px",
    objectFit: "contain",
    boxShadow: "0 5px 20px rgba(0, 0, 0, 0.5)",
  },
  filePill: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "0.8rem",
    color: "#cbd5e1",
  },
  fileInfoBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "6px",
  },
  fileName: {
    fontWeight: 600,
    color: "#ffffff",
    fontSize: "0.9rem",
  },
  fileSize: {
    color: "#64748b",
    fontSize: "0.75rem",
  },
  emptyDropContent: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "8px",
  },
  dropMainText: {
    margin: 0,
    fontSize: "0.95rem",
    fontWeight: 600,
    color: "#e2e8f0",
  },
  dropSubText: {
    margin: 0,
    fontSize: "0.8rem",
    color: "#64748b",
  },
  errorBanner: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "10px 14px",
    borderRadius: "10px",
    background: "rgba(239, 68, 68, 0.15)",
    border: "1px solid rgba(239, 68, 68, 0.3)",
    color: "#fca5a5",
    fontSize: "0.82rem",
    marginTop: "12px",
  },
  actionBtnRow: {
    marginTop: "16px",
  },
  scanActionBtn: {
    width: "100%",
    padding: "12px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #00b4d8 0%, #0077b6 100%)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    color: "#ffffff",
    fontWeight: 700,
    fontSize: "0.92rem",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    boxShadow: "0 4px 18px rgba(0, 180, 216, 0.35)",
    transition: "all 0.2s ease",
  },
  scanActionBtnBusy: {
    opacity: 0.75,
    cursor: "wait",
  },
  resultsCard: {
    marginTop: "20px",
    padding: "18px",
    borderRadius: "16px",
    background: "rgba(15, 23, 42, 0.7)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
  },
  resultsHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "10px",
  },
  verifiedBadge: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "0.85rem",
    fontWeight: 700,
    color: "#10b981",
  },
  scanTimestamp: {
    fontSize: "0.72rem",
    color: "#94a3b8",
  },
  aiSummaryText: {
    margin: "0 0 14px 0",
    fontSize: "0.85rem",
    color: "#cbd5e1",
    lineHeight: 1.5,
  },
  dataGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
    gap: "10px",
    marginBottom: "14px",
  },
  dataStat: {
    background: "rgba(255, 255, 255, 0.04)",
    padding: "10px",
    borderRadius: "10px",
    border: "1px solid rgba(255, 255, 255, 0.06)",
  },
  dataStatLabel: {
    display: "block",
    fontSize: "0.7rem",
    color: "#94a3b8",
    marginBottom: "2px",
  },
  dataStatValue: {
    display: "block",
    fontSize: "0.92rem",
    fontWeight: 700,
    color: "#ffffff",
  },
  itemList: {
    background: "rgba(0, 0, 0, 0.2)",
    borderRadius: "10px",
    padding: "10px",
    marginBottom: "14px",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  itemRow: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "0.82rem",
    color: "#e2e8f0",
  },
  moreItemsText: {
    fontSize: "0.72rem",
    color: "#94a3b8",
    textAlign: "center",
    paddingTop: "4px",
  },
  taskProofCard: {
    background: "rgba(168, 85, 247, 0.08)",
    padding: "12px",
    borderRadius: "12px",
    marginBottom: "14px",
  },
  confidenceRow: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "0.85rem",
    fontWeight: 600,
    marginBottom: "6px",
  },
  confidenceLabel: {
    color: "#cbd5e1",
  },
  confidenceValue: {
    color: "#10b981",
    fontWeight: 700,
  },
  critiqueText: {
    margin: "0 0 8px 0",
    fontSize: "0.82rem",
    color: "#e2e8f0",
    fontStyle: "italic",
  },
  bonusXpPill: {
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    padding: "3px 8px",
    borderRadius: "6px",
    background: "rgba(245, 158, 11, 0.15)",
    color: "#f59e0b",
    fontSize: "0.75rem",
    fontWeight: 700,
  },
  importRow: {
    marginTop: "12px",
  },
  autoImportBtn: {
    width: "100%",
    padding: "10px",
    borderRadius: "10px",
    background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    color: "#ffffff",
    fontWeight: 700,
    fontSize: "0.88rem",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    boxShadow: "0 4px 15px rgba(16, 185, 129, 0.3)",
  },
  importedPill: {
    padding: "10px",
    borderRadius: "10px",
    background: "rgba(16, 185, 129, 0.15)",
    border: "1px solid rgba(16, 185, 129, 0.3)",
    color: "#34d399",
    fontWeight: 600,
    fontSize: "0.85rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
  },
  apiKeySection: {
    marginTop: "18px",
    paddingTop: "14px",
    borderTop: "1px solid rgba(255, 255, 255, 0.06)",
  },
  keyToggleBtn: {
    background: "none",
    border: "none",
    color: "#94a3b8",
    fontSize: "0.75rem",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: 0,
  },
  keyInputRow: {
    display: "flex",
    gap: "8px",
    marginTop: "8px",
  },
  keyInput: {
    flex: 1,
    background: "#090d16",
    border: "1px solid rgba(255, 255, 255, 0.15)",
    borderRadius: "8px",
    color: "#ffffff",
    padding: "6px 10px",
    fontSize: "0.8rem",
  },
  keySaveBtn: {
    background: "rgba(255, 255, 255, 0.1)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    color: "#ffffff",
    padding: "6px 12px",
    borderRadius: "8px",
    fontSize: "0.8rem",
    fontWeight: 600,
    cursor: "pointer",
  },
};
