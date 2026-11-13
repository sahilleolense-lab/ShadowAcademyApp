import React from "react";
import { useApp } from "../../context/AppContext";
import { sound } from "../../utils/audio";
import {
  Users,
  Building2,
  ShieldCheck,
  Crown,
  Sparkles,
} from "lucide-react";

export default function FinanceScopeSelector() {
  const { financeScope, setFinanceScope, scopedFinances } = useApp();

  const scopes = [
    { id: "joint", name: "Joint Household Treasury", icon: "🏛️", badge: "Household" },
    { id: "sahil", name: "Sahil Sovereign Ledger", icon: "👑", badge: "Primary" },
    { id: "gloria", name: "Gloria Sovereign Ledger", icon: "🌸", badge: "Primary" },
    { id: "evelyn", name: "Evelyn Student Stash", icon: "⚡", badge: "Student" },
    { id: "charlee", name: "Charlee Fitness Fund", icon: "🛡️", badge: "Athletics" },
  ];

  const handleSelectScope = (scopeId) => {
    sound.playClick();
    setFinanceScope(scopeId);
  };

  return (
    <div style={styles.container}>
      <div style={styles.topRow}>
        <div style={styles.headingWrap}>
          <div style={styles.scopeIconWrap}>
            <Building2 size={18} color="#10b981" />
          </div>
          <div>
            <div style={styles.titleLine}>
              <span style={styles.scopeTitle}>Command Scope:</span>
              <span style={styles.activeScopeName}>
                {scopes.find((s) => s.id === financeScope)?.name}
              </span>
            </div>
            <p style={styles.scopeDesc}>
              {financeScope === "joint" &&
                "Aggregated household liquidity, shared living obligations, kids' allowances & joint emergency runway"}
              {financeScope === "sahil" &&
                "Sahil's personal engineering retainers, Chase accounts, high-yield savings & dedicated tech expenses"}
              {financeScope === "gloria" &&
                "Gloria's wellness consulting retainers, Capital One checking, Emerald fund & sanctuary expenses"}
              {financeScope === "evelyn" &&
                "Evelyn's student checking, literature pass & quest-funded study treats"}
              {financeScope === "charlee" &&
                "Charlee's fitness checking, athletic facility pass & macro nutrition fuel"}
            </p>
          </div>
        </div>

        {/* Real-time Scope Summary Pill */}
        <div style={styles.quickStatPill}>
          <span style={styles.quickStatLabel}>Net Worth in Scope:</span>
          <span style={styles.quickStatVal}>
            ${scopedFinances.netWorth.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </span>
        </div>
      </div>

      {/* Scope Selector Pills */}
      <div style={styles.pillsRow}>
        {scopes.map((s) => {
          const isActive = financeScope === s.id;
          return (
            <button
              key={s.id}
              className="scope-pill-glow"
              style={{
                ...styles.pillBtn,
                ...(isActive ? styles.pillBtnActive : {}),
              }}
              onClick={() => handleSelectScope(s.id)}
            >
              <span style={styles.pillIcon}>{s.icon}</span>
              <span style={styles.pillName}>{s.name}</span>
              <span
                style={{
                  ...styles.pillBadge,
                  ...(isActive ? styles.pillBadgeActive : {}),
                }}
              >
                {s.badge}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

const styles = {
  container: {
    background: "rgba(15, 23, 42, 0.75)",
    border: "1px solid rgba(16, 185, 129, 0.25)",
    borderRadius: "20px",
    padding: "16px 20px",
    marginBottom: "24px",
    backdropFilter: "blur(12px)",
    boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.5)",
  },
  topRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "14px",
    marginBottom: "14px",
  },
  headingWrap: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  scopeIconWrap: {
    width: "38px",
    height: "38px",
    borderRadius: "12px",
    background: "rgba(16, 185, 129, 0.15)",
    border: "1px solid rgba(16, 185, 129, 0.3)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  titleLine: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  scopeTitle: {
    fontSize: "12px",
    color: "#94a3b8",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    fontWeight: "600",
  },
  activeScopeName: {
    fontSize: "15px",
    fontWeight: "700",
    color: "#ffffff",
  },
  scopeDesc: {
    margin: "2px 0 0 0",
    fontSize: "12px",
    color: "#94a3b8",
  },
  quickStatPill: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "rgba(16, 185, 129, 0.1)",
    border: "1px solid rgba(16, 185, 129, 0.25)",
    borderRadius: "12px",
    padding: "6px 14px",
  },
  quickStatLabel: {
    fontSize: "11px",
    color: "#94a3b8",
  },
  quickStatVal: {
    fontSize: "14px",
    fontWeight: "700",
    color: "#34d399",
    fontVariantNumeric: "tabular-nums",
  },
  pillsRow: {
    display: "flex",
    gap: "8px",
    overflowX: "auto",
    paddingBottom: "4px",
  },
  pillBtn: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "8px 14px",
    borderRadius: "12px",
    background: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    color: "#cbd5e1",
    fontSize: "12px",
    fontWeight: "600",
    cursor: "pointer",
    whiteSpace: "nowrap",
    transition: "all 0.15s ease",
  },
  pillBtnActive: {
    background: "rgba(16, 185, 129, 0.18)",
    borderColor: "rgba(16, 185, 129, 0.45)",
    color: "#ffffff",
    boxShadow: "0 0 15px rgba(16, 185, 129, 0.2)",
  },
  pillIcon: {
    fontSize: "14px",
  },
  pillName: {
    fontSize: "12px",
  },
  pillBadge: {
    fontSize: "9px",
    fontWeight: "700",
    textTransform: "uppercase",
    padding: "2px 6px",
    borderRadius: "6px",
    background: "rgba(255, 255, 255, 0.08)",
    color: "#94a3b8",
  },
  pillBadgeActive: {
    background: "rgba(16, 185, 129, 0.3)",
    color: "#34d399",
  },
};
