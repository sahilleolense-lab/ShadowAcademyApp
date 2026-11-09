import React, { useState, useEffect, useRef } from "react";
import { useApp } from "../../context/AppContext";
import { VoiceCommander } from "../../services/voiceCommander";
import { sound } from "../../utils/audio";
import {
  Mic,
  MicOff,
  X,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Volume2,
  AlertCircle,
  HelpCircle,
} from "lucide-react";

export default function VoiceAssistantModal() {
  const {
    isVoiceOpen,
    setIsVoiceOpen,
    addTransaction,
    addTask,
    toggleTask,
    payBill,
    todayTasks,
    finances,
    recordVoiceLog,
    addGroceryRequest,
  } = useApp();

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [parsedAction, setParsedAction] = useState(null);
  const [executionMessage, setExecutionMessage] = useState(null);

  const commanderRef = useRef(null);

  useEffect(() => {
    if (!isVoiceOpen) {
      if (commanderRef.current) {
        commanderRef.current.stop();
      }
      return;
    }

    commanderRef.current = new VoiceCommander(
      (data) => {
        setTranscript(data.rawText);
        setParsedAction(data.parsedAction);
      },
      (listeningState) => {
        setIsListening(listeningState);
      }
    );

    // Auto-start listening on open
    commanderRef.current.start();
    sound.playVoicePing();

    return () => {
      if (commanderRef.current) {
        commanderRef.current.stop();
      }
    };
  }, [isVoiceOpen]);

  if (!isVoiceOpen) return null;

  const toggleListening = () => {
    if (isListening) {
      commanderRef.current?.stop();
    } else {
      setExecutionMessage(null);
      commanderRef.current?.start();
      sound.playVoicePing();
    }
  };

  const executeParsedAction = () => {
    if (!parsedAction) return;

    sound.playClick();

    if (parsedAction.type === "ADD_TRANSACTION") {
      addTransaction(parsedAction.payload);
      const msg = `Logged $${Math.abs(parsedAction.payload.amount).toFixed(2)} to ${parsedAction.payload.category}!`;
      setExecutionMessage(msg);
      commanderRef.current?.speak(msg);
    } else if (parsedAction.type === "ADD_TASK") {
      addTask(parsedAction.payload);
      const msg = `Created quest "${parsedAction.payload.title}" in ${parsedAction.payload.sphereId.toUpperCase()}!`;
      setExecutionMessage(msg);
      commanderRef.current?.speak(msg);
    } else if (parsedAction.type === "COMPLETE_TASK") {
      const q = parsedAction.payload.query.toLowerCase();
      const matched = todayTasks.find((t) => t.title.toLowerCase().includes(q));
      if (matched) {
        toggleTask(matched.id);
        const msg = `Marked "${matched.title}" as completed!`;
        setExecutionMessage(msg);
        commanderRef.current?.speak(msg);
      } else {
        const msg = `Could not find an active task matching "${parsedAction.payload.query}".`;
        setExecutionMessage(msg);
        commanderRef.current?.speak(msg);
      }
    } else if (parsedAction.type === "PAY_BILL") {
      const q = parsedAction.payload.billName.toLowerCase();
      const matched = finances.bills.find(
        (b) => b.title.toLowerCase().includes(q) || (b.provider && b.provider.toLowerCase().includes(q))
      );
      if (matched) {
        payBill(matched.id);
        const msg = `Paid ${matched.title} for $${matched.amount.toFixed(2)}!`;
        setExecutionMessage(msg);
        commanderRef.current?.speak(msg);
      } else {
        const msg = `Could not locate a bill matching "${parsedAction.payload.billName}".`;
        setExecutionMessage(msg);
        commanderRef.current?.speak(msg);
      }
    } else if (parsedAction.type === "REQUEST_GROCERY") {
      addGroceryRequest(parsedAction.payload);
      const msg = `Requested "${parsedAction.payload.title}" (${parsedAction.payload.category})! Awaiting review from Sahil or Gloria.`;
      setExecutionMessage(msg);
      commanderRef.current?.speak(msg);
    } else {
      recordVoiceLog({ note: parsedAction.payload.note });
      const msg = "Recorded your voice note in the Shadow archive.";
      setExecutionMessage(msg);
      commanderRef.current?.speak(msg);
    }

    recordVoiceLog({
      rawText: transcript,
      action: parsedAction,
    });
  };

  const handleSuggestionClick = (exampleText) => {
    setTranscript(exampleText);
    const action = commanderRef.current?.parseCommand(exampleText);
    setParsedAction(action);
    setExecutionMessage(null);
  };

  return (
    <div style={styles.backdrop} onClick={() => setIsVoiceOpen(false)}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerTitleWrap}>
            <div style={styles.iconBadge}>
              <Mic size={20} color="#00f0ff" />
            </div>
            <div>
              <h2 style={styles.title}>Voice Commander AI</h2>
              <p style={styles.subtitle}>Speak naturally to log finances, quests, and daily milestones</p>
            </div>
          </div>
          <button style={styles.closeBtn} onClick={() => setIsVoiceOpen(false)}>
            <X size={18} />
          </button>
        </div>

        {/* Listening Visualizer */}
        <div style={styles.visualizerBox}>
          <div
            style={{
              ...styles.micCircle,
              ...(isListening ? styles.micCircleActive : {}),
            }}
            onClick={toggleListening}
          >
            {isListening ? (
              <Mic size={32} color="#00f0ff" />
            ) : (
              <MicOff size={32} color="#94a3b8" />
            )}
          </div>

          {/* Soundwave animation */}
          {isListening && (
            <div style={styles.soundwaves}>
              <div style={{ ...styles.bar, animationDelay: "0.1s" }} />
              <div style={{ ...styles.bar, animationDelay: "0.3s" }} />
              <div style={{ ...styles.bar, animationDelay: "0.2s" }} />
              <div style={{ ...styles.bar, animationDelay: "0.4s" }} />
              <div style={{ ...styles.bar, animationDelay: "0.15s" }} />
            </div>
          )}

          <p style={styles.statusText}>
            {isListening ? "Listening... Speak now" : "Microphone paused. Click to listen"}
          </p>
        </div>

        {/* Live Transcript Stream */}
        <div style={styles.transcriptBox}>
          <span style={styles.transcriptLabel}>Live Speech Transcript:</span>
          <p style={styles.transcriptText}>
            {transcript || "Speak an action, e.g., 'Spent $45 on groceries at Trader Joe's'..."}
          </p>
        </div>

        {/* Parsed Action Card */}
        {parsedAction && (
          <div style={styles.actionCard}>
            <div style={styles.actionCardHeader}>
              <div style={styles.actionBadge}>
                <Sparkles size={14} color="#00f0ff" />
                <span>AI Action Intent Detected</span>
              </div>
              <span style={styles.actionType}>{parsedAction.type}</span>
            </div>

            <p style={styles.actionSummary}>{parsedAction.summary}</p>

            <button style={styles.executeBtn} onClick={executeParsedAction}>
              <span>Execute Action</span>
              <ArrowRight size={16} />
            </button>
          </div>
        )}

        {/* Execution Feedback */}
        {executionMessage && (
          <div style={styles.feedbackBox}>
            <CheckCircle2 size={18} color="#10b981" />
            <span>{executionMessage}</span>
          </div>
        )}

        {/* Quick Suggestion Chips */}
        <div style={styles.suggestionSection}>
          <span style={styles.suggestionLabel}>Try saying:</span>
          <div style={styles.chipRow}>
            {[
              "Spent $42 on groceries at Trader Joe's",
              "Add physical task 50 pushups",
              "Pay gigabit fiber internet bill",
              "Mark deep work completed",
              "Earned 1500 dollars for consulting",
            ].map((chip, idx) => (
              <button
                key={idx}
                style={styles.chip}
                onClick={() => handleSuggestionClick(chip)}
              >
                "{chip}"
              </button>
            ))}
          </div>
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
    maxWidth: "580px",
    padding: "24px",
    boxShadow: "0 25px 60px -15px rgba(0, 0, 0, 0.8), 0 0 40px rgba(0, 240, 255, 0.2)",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
    paddingBottom: "16px",
    marginBottom: "20px",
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
  title: {
    margin: 0,
    fontSize: "1.2rem",
    fontWeight: 700,
    color: "#ffffff",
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
  visualizerBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "14px",
    padding: "20px 0",
  },
  micCircle: {
    width: "72px",
    height: "72px",
    borderRadius: "50%",
    background: "rgba(255, 255, 255, 0.05)",
    border: "2px solid rgba(255, 255, 255, 0.15)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    transition: "all 0.25s ease",
  },
  micCircleActive: {
    background: "rgba(0, 240, 255, 0.15)",
    borderColor: "#00f0ff",
    boxShadow: "0 0 30px rgba(0, 240, 255, 0.4)",
  },
  soundwaves: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    height: "28px",
  },
  bar: {
    width: "4px",
    backgroundColor: "#00f0ff",
    borderRadius: "2px",
    animation: "soundwave 0.8s ease-in-out infinite",
  },
  statusText: {
    margin: 0,
    fontSize: "0.82rem",
    color: "#94a3b8",
  },
  transcriptBox: {
    background: "rgba(15, 23, 42, 0.6)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "14px",
    padding: "14px",
    marginBottom: "16px",
  },
  transcriptLabel: {
    display: "block",
    fontSize: "0.72rem",
    color: "#64748b",
    marginBottom: "4px",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  transcriptText: {
    margin: 0,
    fontSize: "0.95rem",
    color: "#f1f5f9",
    fontStyle: "italic",
    lineHeight: 1.4,
  },
  actionCard: {
    background: "rgba(0, 240, 255, 0.05)",
    border: "1px solid rgba(0, 240, 255, 0.3)",
    borderRadius: "14px",
    padding: "14px",
    marginBottom: "16px",
  },
  actionCardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "8px",
  },
  actionBadge: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "0.75rem",
    color: "#00f0ff",
    fontWeight: 700,
  },
  actionType: {
    fontSize: "0.68rem",
    color: "#94a3b8",
    background: "rgba(255, 255, 255, 0.06)",
    padding: "2px 6px",
    borderRadius: "4px",
  },
  actionSummary: {
    margin: "0 0 12px 0",
    fontSize: "0.9rem",
    fontWeight: 600,
    color: "#ffffff",
  },
  executeBtn: {
    width: "100%",
    padding: "10px",
    borderRadius: "10px",
    background: "linear-gradient(135deg, #00b4d8 0%, #0077b6 100%)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    color: "#ffffff",
    fontWeight: 700,
    fontSize: "0.85rem",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "6px",
  },
  feedbackBox: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "10px 14px",
    borderRadius: "10px",
    background: "rgba(16, 185, 129, 0.15)",
    border: "1px solid rgba(16, 185, 129, 0.3)",
    color: "#34d399",
    fontSize: "0.85rem",
    fontWeight: 600,
    marginBottom: "16px",
  },
  suggestionSection: {
    borderTop: "1px solid rgba(255, 255, 255, 0.06)",
    paddingTop: "14px",
  },
  suggestionLabel: {
    display: "block",
    fontSize: "0.75rem",
    color: "#64748b",
    marginBottom: "8px",
  },
  chipRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: "6px",
  },
  chip: {
    background: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    color: "#94a3b8",
    borderRadius: "9999px",
    padding: "5px 10px",
    fontSize: "0.75rem",
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
};
