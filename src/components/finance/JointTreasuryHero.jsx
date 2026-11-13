import React from "react";
import { useApp } from "../../context/AppContext";
import { sound } from "../../utils/audio";
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  ShieldCheck,
  Plus,
  ScanLine,
  Sparkles,
  Clock,
  Landmark,
  Scale,
} from "lucide-react";

export default function JointTreasuryHero({ onOpenAddTx }) {
  const { scopedFinances, setIsScannerOpen } = useApp();

  const {
    isJoint,
    scope,
    totalLiquidBalance,
    totalCreditDebt,
    netWorth,
    monthlyIncome,
    monthlyExpense,
    netSavings,
    savingsRate,
    runwayMonths,
    coSovereign,
  } = scopedFinances;

  return (
    <div style={styles.container}>
      {/* Top Banner / Actions */}
      <div style={styles.topRow}>
        <div style={styles.titleWrap}>
          <div style={styles.iconOrb}>
            <Landmark size={24} color="#10b981" />
          </div>
          <div>
            <div style={styles.titleBadgeRow}>
              <h2 style={styles.title}>
                {isJoint ? "Joint Household Treasury" : `${scope.toUpperCase()} Energy Command`}
              </h2>
              <span style={styles.scopeBadge}>
                {isJoint ? "CO-COMMAND: SAHIL 👑 & GLORIA 🌸" : `PROFILE: ${scope.toUpperCase()}`}
              </span>
            </div>
            <p style={styles.subtitle}>
              {isJoint
                ? "Unified family balance sheet, emergency runway, shared obligations & co-sovereign wealth flow"
                : `Individual liquidity, personal income streams, discretionary spend & account balances`}
            </p>
          </div>
        </div>

        <div style={styles.actionsWrap}>
          <button
            style={styles.actionBtnOutline}
            onClick={() => {
              sound.playLaserScan();
              setIsScannerOpen(true);
            }}
          >
            <ScanLine size={16} color="#00f0ff" />
            <span>AI Scan Statement / Receipt</span>
          </button>

          <button
            style={styles.actionBtnPrimary}
            onClick={() => {
              sound.playClick();
              onOpenAddTx();
            }}
          >
            <Plus size={16} />
            <span>Log Transaction</span>
          </button>
        </div>
      </div>

      {/* Primary Metrics Grid */}
      <div style={styles.metricsGrid}>
        {/* Net Worth */}
        <div className="glow-card-hover" style={styles.metricCard}>
          <div style={styles.metricHeader}>
            <span style={styles.metricLabel}>Net Liquid Worth</span>
            <div style={styles.badgeGreen}>
              <Wallet size={16} color="#10b981" />
            </div>
          </div>
          <div style={styles.metricVal}>
            ${netWorth.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </div>
          <span style={styles.metricSub}>
            Liquid: ${totalLiquidBalance.toLocaleString("en-US", { minimumFractionDigits: 0 })}
            {totalCreditDebt > 0 && ` • Debt: -$${totalCreditDebt.toFixed(0)}`}
          </span>
        </div>

        {/* Monthly Inflow */}
        <div className="glow-card-hover" style={styles.metricCard}>
          <div style={styles.metricHeader}>
            <span style={styles.metricLabel}>Monthly Inflow (Income)</span>
            <div style={styles.badgeBlue}>
              <TrendingUp size={16} color="#00f0ff" />
            </div>
          </div>
          <div style={{ ...styles.metricVal, color: "#00f0ff" }}>
            +${monthlyIncome.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </div>
          <span style={styles.metricSub}>Consulting retainers & deposits</span>
        </div>

        {/* Monthly Outflow */}
        <div className="glow-card-hover" style={styles.metricCard}>
          <div style={styles.metricHeader}>
            <span style={styles.metricLabel}>Monthly Outflow (Spend)</span>
            <div style={styles.badgeRed}>
              <TrendingDown size={16} color="#f43f5e" />
            </div>
          </div>
          <div style={{ ...styles.metricVal, color: "#fca5a5" }}>
            -${monthlyExpense.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </div>
          <span style={styles.metricSub}>Bills, groceries, rent & life ops</span>
        </div>

        {/* Net Savings & Runway */}
        <div className="glow-card-hover" style={{ ...styles.metricCard, ...styles.runwayCard }}>
          <div style={styles.metricHeader}>
            <span style={styles.metricLabel}>Emergency Living Runway</span>
            <div style={styles.badgeGold}>
              <ShieldCheck size={16} color="#eab308" />
            </div>
          </div>
          <div style={{ ...styles.metricVal, color: "#fef08a" }}>
            {runwayMonths} <span style={styles.unitText}>Months</span>
          </div>
          <span style={styles.metricSub}>
            Savings Rate: <strong>{savingsRate}%</strong> (+${netSavings.toFixed(0)}/mo)
          </span>
        </div>
      </div>

      {/* Sahil & Gloria Co-Sovereignty Synergy Panel (Visible in Joint Mode) */}
      {isJoint && (
        <div style={styles.synergyPanel}>
          <div style={styles.synergyHeader}>
            <div style={styles.synergyTitleWrap}>
              <Scale size={16} color="#10b981" />
              <span style={styles.synergyTitle}>Sahil & Gloria Co-Sovereign Household Synergy</span>
            </div>
            <span style={styles.synergyBadge}>Balanced Kinship Governance</span>
          </div>

          <div style={styles.synergyGrid}>
            {/* Sahil Column */}
            <div style={styles.partnerCard}>
              <div style={styles.partnerTop}>
                <span style={styles.partnerAvatar}>👑</span>
                <div>
                  <h4 style={styles.partnerName}>Sahil</h4>
                  <span style={styles.partnerRole}>Chief Systems & Engineering</span>
                </div>
              </div>
              <div style={styles.partnerStats}>
                <div style={styles.partnerStatRow}>
                  <span style={styles.partnerStatLabel}>Monthly Inflow:</span>
                  <span style={styles.partnerStatVal}>+${coSovereign.sahilInflow.toLocaleString("en-US")}</span>
                </div>
                <div style={styles.partnerStatRow}>
                  <span style={styles.partnerStatLabel}>Personal Liquidity:</span>
                  <span style={styles.partnerStatVal}>${coSovereign.sahilBalance.toLocaleString("en-US")}</span>
                </div>
                <div style={styles.partnerStatRow}>
                  <span style={styles.partnerStatLabel}>Primary Accounts:</span>
                  <span style={styles.partnerStatMuted}>Chase Checking, Marcus HYSA</span>
                </div>
              </div>
            </div>

            {/* Gloria Column */}
            <div style={styles.partnerCard}>
              <div style={styles.partnerTop}>
                <span style={styles.partnerAvatar}>🌸</span>
                <div>
                  <h4 style={styles.partnerName}>Gloria</h4>
                  <span style={styles.partnerRole}>Alchemical Sanctuary & Wellness</span>
                </div>
              </div>
              <div style={styles.partnerStats}>
                <div style={styles.partnerStatRow}>
                  <span style={styles.partnerStatLabel}>Monthly Inflow:</span>
                  <span style={styles.partnerStatVal}>+${coSovereign.gloriaInflow.toLocaleString("en-US")}</span>
                </div>
                <div style={styles.partnerStatRow}>
                  <span style={styles.partnerStatLabel}>Personal Liquidity:</span>
                  <span style={styles.partnerStatVal}>${coSovereign.gloriaBalance.toLocaleString("en-US")}</span>
                </div>
                <div style={styles.partnerStatRow}>
                  <span style={styles.partnerStatLabel}>Primary Accounts:</span>
                  <span style={styles.partnerStatMuted}>Capital One, Emerald Growth (Ally)</span>
                </div>
              </div>
            </div>

            {/* Joint Reserve Column */}
            <div style={{ ...styles.partnerCard, ...styles.jointReserveCard }}>
              <div style={styles.partnerTop}>
                <span style={styles.partnerAvatar}>🏛️</span>
                <div>
                  <h4 style={styles.partnerName}>Joint Household Reserve</h4>
                  <span style={styles.partnerRole}>Shared Family Buffer</span>
                </div>
              </div>
              <div style={styles.partnerStats}>
                <div style={styles.partnerStatRow}>
                  <span style={styles.partnerStatLabel}>Reserve Liquidity:</span>
                  <span style={{ ...styles.partnerStatVal, color: "#34d399" }}>$14,500.00</span>
                </div>
                <div style={styles.partnerStatRow}>
                  <span style={styles.partnerStatLabel}>Institution:</span>
                  <span style={styles.partnerStatVal}>Fidelity Cash Reserve</span>
                </div>
                <div style={styles.partnerStatRow}>
                  <span style={styles.partnerStatLabel}>Coverage:</span>
                  <span style={styles.partnerStatMuted}>Lease, Electric, Fiber, Insurance</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    background: "radial-gradient(circle at top right, rgba(16, 185, 129, 0.12) 0%, rgba(15, 23, 42, 0.85) 100%)",
    border: "1px solid rgba(16, 185, 129, 0.25)",
    boxShadow: "0 15px 35px -10px rgba(0, 0, 0, 0.6), 0 0 25px rgba(16, 185, 129, 0.1)",
    borderRadius: "24px",
    padding: "24px 28px",
    marginBottom: "24px",
    backdropFilter: "blur(12px)",
  },
  topRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    flexWrap: "wrap",
    gap: "16px",
    marginBottom: "20px",
  },
  titleWrap: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  iconOrb: {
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
  titleBadgeRow: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
  },
  title: {
    margin: 0,
    fontSize: "22px",
    fontWeight: "700",
    color: "#ffffff",
    letterSpacing: "-0.01em",
  },
  scopeBadge: {
    fontSize: "10px",
    fontWeight: "800",
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    padding: "3px 10px",
    borderRadius: "14px",
    background: "rgba(16, 185, 129, 0.15)",
    border: "1px solid rgba(16, 185, 129, 0.35)",
    color: "#34d399",
  },
  subtitle: {
    margin: "4px 0 0 0",
    fontSize: "13px",
    color: "#94a3b8",
  },
  actionsWrap: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
  },
  actionBtnOutline: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "9px 16px",
    borderRadius: "12px",
    background: "rgba(0, 240, 255, 0.08)",
    border: "1px solid rgba(0, 240, 255, 0.25)",
    color: "#00f0ff",
    fontSize: "12px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.15s ease",
  },
  actionBtnPrimary: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "9px 18px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
    border: "none",
    color: "#ffffff",
    fontSize: "13px",
    fontWeight: "700",
    cursor: "pointer",
    boxShadow: "0 0 15px rgba(16, 185, 129, 0.35)",
  },
  metricsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
    gap: "14px",
    marginBottom: "20px",
  },
  metricCard: {
    background: "rgba(12, 18, 36, 0.68)",
    backdropFilter: "blur(24px) saturate(180%)",
    WebkitBackdropFilter: "blur(24px) saturate(180%)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    borderRadius: "16px",
    padding: "16px",
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    boxShadow: "0 12px 30px -8px rgba(0, 0, 0, 0.6), inset 0 1px 1px 0 rgba(255, 255, 255, 0.18)",
  },
  runwayCard: {
    background: "radial-gradient(circle at top right, rgba(234, 179, 8, 0.18) 0%, rgba(12, 18, 36, 0.68) 100%)",
    border: "1px solid rgba(234, 179, 8, 0.35)",
    boxShadow: "0 12px 30px -8px rgba(0, 0, 0, 0.6), inset 0 1px 1px 0 rgba(255, 255, 255, 0.18)",
  },
  metricHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  metricLabel: {
    fontSize: "11px",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    color: "#94a3b8",
  },
  badgeGreen: {
    width: "28px",
    height: "28px",
    borderRadius: "8px",
    background: "rgba(16, 185, 129, 0.15)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  badgeBlue: {
    width: "28px",
    height: "28px",
    borderRadius: "8px",
    background: "rgba(0, 240, 255, 0.15)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  badgeRed: {
    width: "28px",
    height: "28px",
    borderRadius: "8px",
    background: "rgba(244, 63, 94, 0.15)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  badgeGold: {
    width: "28px",
    height: "28px",
    borderRadius: "8px",
    background: "rgba(234, 179, 8, 0.15)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  metricVal: {
    fontSize: "24px",
    fontWeight: "700",
    color: "#ffffff",
    letterSpacing: "-0.02em",
  },
  unitText: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#94a3b8",
  },
  metricSub: {
    fontSize: "11px",
    color: "#64748b",
  },
  synergyPanel: {
    background: "rgba(3, 7, 18, 0.45)",
    border: "1px solid rgba(255, 255, 255, 0.06)",
    borderRadius: "16px",
    padding: "16px 20px",
  },
  synergyHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "14px",
    flexWrap: "wrap",
    gap: "8px",
  },
  synergyTitleWrap: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  synergyTitle: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#ffffff",
  },
  synergyBadge: {
    fontSize: "10px",
    fontWeight: "700",
    color: "#34d399",
    background: "rgba(16, 185, 129, 0.12)",
    padding: "2px 8px",
    borderRadius: "8px",
  },
  synergyGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "12px",
  },
  partnerCard: {
    background: "rgba(255, 255, 255, 0.03)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "12px",
    padding: "12px 14px",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  jointReserveCard: {
    background: "rgba(16, 185, 129, 0.05)",
    border: "1px solid rgba(16, 185, 129, 0.2)",
  },
  partnerTop: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  partnerAvatar: {
    fontSize: "20px",
  },
  partnerName: {
    margin: 0,
    fontSize: "14px",
    fontWeight: "700",
    color: "#ffffff",
  },
  partnerRole: {
    fontSize: "11px",
    color: "#94a3b8",
  },
  partnerStats: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    fontSize: "11px",
  },
  partnerStatRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  partnerStatLabel: {
    color: "#94a3b8",
  },
  partnerStatVal: {
    color: "#ffffff",
    fontWeight: "600",
  },
  partnerStatMuted: {
    color: "#64748b",
  },
};
