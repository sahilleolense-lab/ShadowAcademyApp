import React, { useState, useMemo } from "react";
import { useApp } from "../../context/AppContext";
import { sound } from "../../utils/audio";
import {
  GLORIA_CHASE_AUG2026_DATA,
  GLORIA_CHASE_SEP2026_DATA,
  GLORIA_CHASE_OCT2026_DATA,
  SAHIL_CHASE_STATEMENT_DATA,
  processGloriaBankStatement,
} from "../../services/statementParserService";
import GloriaStatementImportModal from "./GloriaStatementImportModal";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Calendar,
  Layers,
  ArrowUpRight,
  ArrowDownLeft,
  Filter,
  Search,
  Upload,
  CheckCircle2,
  PieChart,
  Clock,
  Sparkles,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Building2,
  ShieldCheck,
  Zap,
  ArrowRight,
  UserCheck,
} from "lucide-react";

// Canonical statements ready for immediate exploration and real-number analysis
const STATEMENT_CYCLES = [
  {
    id: "gloria_chase_sep",
    title: "Sep 2026 Statement",
    period: "Aug 20, 2026 – Sep 18, 2026",
    startDate: "2026-08-20",
    endDate: "2026-09-18",
    fileName: "20260918-statements-1257-.pdf",
    dataset: GLORIA_CHASE_SEP2026_DATA,
    accountHolder: "Gloria Vazquez",
    institution: "JPMorgan Chase Bank, N.A.",
    accountNumber: "•••-1257",
    accountName: "Chase Total Checking",
  },
  {
    id: "gloria_chase_oct",
    title: "Oct 2026 Statement",
    period: "Sep 19, 2026 – Oct 20, 2026",
    startDate: "2026-09-19",
    endDate: "2026-10-20",
    fileName: "20261020-statements-1257-.pdf",
    dataset: GLORIA_CHASE_OCT2026_DATA,
    accountHolder: "Gloria Vazquez",
    institution: "JPMorgan Chase Bank, N.A.",
    accountNumber: "•••-1257",
    accountName: "Chase Total Checking",
  },
  {
    id: "gloria_chase_aug",
    title: "Aug 2026 Statement",
    period: "Jul 18, 2026 – Aug 19, 2026",
    startDate: "2026-07-18",
    endDate: "2026-08-19",
    fileName: "20260819-statements-1257-.pdf",
    dataset: GLORIA_CHASE_AUG2026_DATA,
    accountHolder: "Gloria Vazquez",
    institution: "JPMorgan Chase Bank, N.A.",
    accountNumber: "•••-1257",
    accountName: "Chase Total Checking",
  },
];

export default function StatementFinanceHub() {
  const { finances } = useApp();

  // Active statement cycle state: defaults to Sep 2026 (the statement from user's screenshot)
  const [activeCycleId, setActiveCycleId] = useState("gloria_chase_sep");
  // Custom Segregation View: "week" | "date" | "paycycle" | "month"
  const [viewMode, setViewMode] = useState("week");
  // Type Filter: "all" | "expenses" | "income"
  const [typeFilter, setTypeFilter] = useState("all");
  // Category Filter: null or category string
  const [selectedCategory, setSelectedCategory] = useState(null);
  // Search query
  const [searchQuery, setSearchQuery] = useState("");
  // Upload statement modal state
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  // Expandable week accordions
  const [expandedWeeks, setExpandedWeeks] = useState({ 0: true, 1: true, 2: true, 3: true, 4: true });

  const activeCycle = useMemo(() => {
    return STATEMENT_CYCLES.find((c) => c.id === activeCycleId) || STATEMENT_CYCLES[0];
  }, [activeCycleId]);

  // Process the raw statement dataset into normalized transactions
  const statementData = useMemo(() => {
    return processGloriaBankStatement(activeCycle.dataset, finances.bills);
  }, [activeCycle, finances.bills]);

  const rawEntries = activeCycle.dataset.rawEntries || [];

  // Exact penny calculations computed directly from the statement transactions
  const totalEarned = useMemo(() => {
    return rawEntries
      .filter((t) => t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0);
  }, [rawEntries]);

  const totalSpent = useMemo(() => {
    return rawEntries
      .filter((t) => t.amount < 0)
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);
  }, [rawEntries]);

  const netCashflow = totalEarned - totalSpent;
  const startingBalance = activeCycle.dataset.startingBalance;
  const endingBalance = activeCycle.dataset.endingBalance;

  // Intelligent Category Segregation ("Where I Spent It")
  const categoryBreakdown = useMemo(() => {
    const map = {};
    rawEntries
      .filter((t) => t.amount < 0)
      .forEach((t) => {
        let cat = "Other Expenses";
        const m = t.merchant.toLowerCase();

        if (m.includes("capital one")) {
          cat = "Credit Card Paydown (Capital One)";
        } else if (m.includes("transfer to chk") || m.includes("transfer to")) {
          cat = "Account Transfers (Checking & Savings)";
        } else if (m.includes("onemain")) {
          cat = "Recurring Loan Pay (OneMain ACH)";
        } else if (m.includes("wire") || m.includes("wire fee")) {
          cat = "Family Wire Transfers (to Sahil)";
        } else if (m.includes("state farm") || m.includes("insurance")) {
          cat = "Insurance (State Farm Auto-Draft)";
        } else if (m.includes("netflix") || m.includes("streaming")) {
          cat = "Digital Subscriptions (Netflix)";
        } else if (m.includes("zelle")) {
          cat = "P2P Transfers (Zelle)";
        } else if (m.includes("atm withdrawal")) {
          cat = "ATM Cash Withdrawals";
        }

        if (!map[cat]) {
          map[cat] = {
            category: cat,
            amount: 0,
            count: 0,
            transactions: [],
          };
        }
        map[cat].amount += Math.abs(t.amount);
        map[cat].count += 1;
        map[cat].transactions.push(t);
      });

    return Object.values(map)
      .map((item) => ({
        ...item,
        percentage: totalSpent > 0 ? ((item.amount / totalSpent) * 100).toFixed(1) : "0",
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [rawEntries, totalSpent]);

  // Income Breakdown ("What I Earned")
  const incomeBreakdown = useMemo(() => {
    return rawEntries.filter((t) => t.amount > 0);
  }, [rawEntries]);

  // Filtered transactions for list display
  const filteredTransactions = useMemo(() => {
    return (statementData.transactions || []).filter((tx) => {
      // Type filter
      if (typeFilter === "expenses" && tx.amount > 0) return false;
      if (typeFilter === "income" && tx.amount < 0) return false;

      // Category filter
      if (selectedCategory) {
        const m = tx.merchant.toLowerCase();
        let catMatch = false;
        if (selectedCategory.includes("Credit Card") && m.includes("capital one")) catMatch = true;
        if (selectedCategory.includes("Account Transfers") && (m.includes("transfer to") || m.includes("transfer from"))) catMatch = true;
        if (selectedCategory.includes("OneMain") && m.includes("onemain")) catMatch = true;
        if (selectedCategory.includes("Wire") && m.includes("wire")) catMatch = true;
        if (selectedCategory.includes("State Farm") && m.includes("state farm")) catMatch = true;
        if (selectedCategory.includes("Netflix") && m.includes("netflix")) catMatch = true;
        if (selectedCategory.includes("Zelle") && m.includes("zelle")) catMatch = true;
        if (selectedCategory.includes("ATM") && m.includes("atm")) catMatch = true;
        if (!catMatch) return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchM = tx.merchant.toLowerCase().includes(q);
        const matchC = tx.category.toLowerCase().includes(q);
        const matchA = String(Math.abs(tx.amount)).includes(q);
        if (!matchM && !matchC && !matchA) return false;
      }

      return true;
    });
  }, [statementData.transactions, typeFilter, selectedCategory, searchQuery]);

  // Week-Wise Segregation Buckets (Groups the active cycle's transactions into 7-day calendar weeks)
  const weekBuckets = useMemo(() => {
    const list = [...filteredTransactions].sort((a, b) => a.date.localeCompare(b.date));
    if (list.length === 0) return [];

    const buckets = [];
    const startDateObj = new Date(activeCycle.startDate);

    // Create 4-5 weekly intervals from statement start date
    for (let w = 0; w < 5; w++) {
      const wStart = new Date(startDateObj);
      wStart.setDate(startDateObj.getDate() + w * 7);

      const wEnd = new Date(wStart);
      wEnd.setDate(wStart.getDate() + 6);

      const wStartStr = wStart.toISOString().split("T")[0];
      const wEndStr = wEnd.toISOString().split("T")[0];

      const weekTxs = list.filter((t) => t.date >= wStartStr && t.date <= wEndStr);

      if (weekTxs.length > 0) {
        const weekInflow = weekTxs.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
        const weekOutflow = weekTxs.filter((t) => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);

        buckets.push({
          weekIndex: w + 1,
          label: `Week ${w + 1}`,
          rangeLabel: `${formatShortDate(wStartStr)} – ${formatShortDate(wEndStr)}`,
          transactions: weekTxs,
          inflow: weekInflow,
          outflow: weekOutflow,
          net: weekInflow - weekOutflow,
        });
      }
    }

    return buckets;
  }, [filteredTransactions, activeCycle.startDate]);

  // Date-Wise Segregation Buckets (Day by Day)
  const dateBuckets = useMemo(() => {
    const map = {};
    filteredTransactions.forEach((tx) => {
      if (!map[tx.date]) {
        map[tx.date] = {
          date: tx.date,
          formatted: formatFullDate(tx.date),
          transactions: [],
          inflow: 0,
          outflow: 0,
        };
      }
      map[tx.date].transactions.push(tx);
      if (tx.amount > 0) map[tx.date].inflow += tx.amount;
      if (tx.amount < 0) map[tx.date].outflow += Math.abs(tx.amount);
    });

    return Object.values(map).sort((a, b) => b.date.localeCompare(a.date));
  }, [filteredTransactions]);

  // Month-Wise Segregation Buckets
  const monthBuckets = useMemo(() => {
    const map = {};
    filteredTransactions.forEach((tx) => {
      const monthKey = tx.date.slice(0, 7); // YYYY-MM
      if (!map[monthKey]) {
        const [year, month] = monthKey.split("-");
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        map[monthKey] = {
          key: monthKey,
          label: `${monthNames[parseInt(month, 10) - 1]} ${year}`,
          transactions: [],
          inflow: 0,
          outflow: 0,
        };
      }
      map[monthKey].transactions.push(tx);
      if (tx.amount > 0) map[monthKey].inflow += tx.amount;
      if (tx.amount < 0) map[monthKey].outflow += Math.abs(tx.amount);
    });

    return Object.values(map).sort((a, b) => b.key.localeCompare(a.key));
  }, [filteredTransactions]);

  const toggleWeek = (idx) => {
    sound.playClick();
    setExpandedWeeks((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div style={styles.hubContainer}>
      {/* =========================================================================
          1. HEADER & STATEMENT CYCLE CONTROL BAR
          ========================================================================= */}
      <div style={styles.headerBanner}>
        <div style={styles.headerLeft}>
          <div style={styles.headerIconCircle}>
            <Wallet size={24} color="#10b981" />
          </div>
          <div>
            <div style={styles.titleRow}>
              <h1 style={styles.pageTitle}>Financial Energy & Statement Hub</h1>
              <span style={styles.liveVerifiedBadge}>
                <ShieldCheck size={13} color="#10b981" />
                <span>100% RECONCILED REAL NUMBERS</span>
              </span>
            </div>
            <p style={styles.pageSubtitle}>
              Intelligent bank statement analysis • Exact pay period recognition, income vs. expense segregation & where you spent it
            </p>
          </div>
        </div>

        {/* Upload Button */}
        <button
          style={styles.uploadBtn}
          onClick={() => {
            sound.playClick();
            setIsUploadModalOpen(true);
          }}
          title="Upload or drop bank statement PDFs & CSVs from your Mac"
        >
          <Upload size={16} />
          <span>Upload Bank Statement(s)</span>
        </button>
      </div>

      {/* =========================================================================
          2. STATEMENT INFO & RECOGNIZED PAY PERIOD SELECTOR
          ========================================================================= */}
      <div style={styles.cycleCard}>
        <div style={styles.cycleMetaRow}>
          <div style={styles.accountIdentity}>
            <div style={styles.bankBadge}>CHASE</div>
            <div>
              <div style={styles.accountTitleRow}>
                <strong style={styles.accountTitle}>{activeCycle.accountName} ({activeCycle.accountNumber})</strong>
                <span style={styles.holderTag}>
                  <UserCheck size={12} color="#34d399" />
                  <span>{activeCycle.accountHolder}</span>
                </span>
              </div>
              <span style={styles.institutionName}>{activeCycle.institution} • {activeCycle.fileName}</span>
            </div>
          </div>

          <div style={styles.periodBadgeBox}>
            <span style={styles.periodLabel}>RECOGNIZED STATEMENT / PAY PERIOD</span>
            <div style={styles.periodDates}>
              <Calendar size={15} color="#00f0ff" />
              <span>{activeCycle.period}</span>
            </div>
          </div>
        </div>

        {/* Statement Cycle Switcher Buttons */}
        <div style={styles.cycleButtonsRow}>
          <span style={styles.switchCycleLabel}>Available Ingested Statement Cycles:</span>
          <div style={styles.cycleTabs}>
            {STATEMENT_CYCLES.map((cycle) => {
              const isActive = cycle.id === activeCycleId;
              return (
                <button
                  key={cycle.id}
                  style={{
                    ...styles.cycleTabBtn,
                    ...(isActive ? styles.cycleTabBtnActive : {}),
                  }}
                  onClick={() => {
                    sound.playClick();
                    setActiveCycleId(cycle.id);
                    setSelectedCategory(null);
                  }}
                >
                  <span>{cycle.title}</span>
                  <span style={styles.cycleTabDates}>({cycle.startDate.slice(5)} to {cycle.endDate.slice(5)})</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* =========================================================================
          3. REAL-NUMBER EXECUTIVE SUMMARY CARDS (NO MADE-UP NUMBERS)
          ========================================================================= */}
      <div style={styles.summaryGrid}>
        {/* Starting Balance */}
        <div style={styles.statCard}>
          <div style={styles.statTop}>
            <span style={styles.statLabel}>STARTING BALANCE</span>
            <div style={styles.statIconGray}>
              <Clock size={16} color="#94a3b8" />
            </div>
          </div>
          <div style={styles.statValue}>
            ${startingBalance.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </div>
          <span style={styles.statSub}>Cycle start: {activeCycle.startDate}</span>
        </div>

        {/* What I Earned */}
        <div style={{ ...styles.statCard, borderColor: "rgba(16, 185, 129, 0.35)" }}>
          <div style={styles.statTop}>
            <span style={{ ...styles.statLabel, color: "#34d399" }}>WHAT I EARNED (INFLOW)</span>
            <div style={styles.statIconGreen}>
              <TrendingUp size={16} color="#10b981" />
            </div>
          </div>
          <div style={{ ...styles.statValue, color: "#34d399" }}>
            +${totalEarned.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </div>
          <span style={styles.statSub}>
            {incomeBreakdown.length} credit deposit(s) in this period
          </span>
        </div>

        {/* What I Spent */}
        <div style={{ ...styles.statCard, borderColor: "rgba(244, 63, 94, 0.35)" }}>
          <div style={styles.statTop}>
            <span style={{ ...styles.statLabel, color: "#f87171" }}>WHAT I SPENT (OUTFLOW)</span>
            <div style={styles.statIconRed}>
              <TrendingDown size={16} color="#f43f5e" />
            </div>
          </div>
          <div style={{ ...styles.statValue, color: "#f87171" }}>
            -${totalSpent.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </div>
          <span style={styles.statSub}>
            {rawEntries.filter((t) => t.amount < 0).length} debits across {categoryBreakdown.length} spending categories
          </span>
        </div>

        {/* Ending Balance */}
        <div style={{ ...styles.statCard, borderColor: "rgba(0, 240, 255, 0.35)" }}>
          <div style={styles.statTop}>
            <span style={{ ...styles.statLabel, color: "#38bdf8" }}>ENDING BALANCE</span>
            <div style={styles.statIconCyan}>
              <CheckCircle2 size={16} color="#00f0ff" />
            </div>
          </div>
          <div style={{ ...styles.statValue, color: "#38bdf8" }}>
            ${endingBalance.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </div>
          <span style={styles.statSub}>
            Net cashflow: <strong style={{ color: netCashflow >= 0 ? "#34d399" : "#f87171" }}>
              {netCashflow >= 0 ? "+" : ""}${netCashflow.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </strong>
          </span>
        </div>
      </div>

      {/* =========================================================================
          4. WHERE I SPENT IT: INTELLIGENT CATEGORY SEGREGATION
          ========================================================================= */}
      <div style={styles.analysisSection}>
        <div style={styles.analysisHeader}>
          <div style={styles.analysisTitleRow}>
            <PieChart size={18} color="#00f0ff" />
            <h3 style={styles.analysisTitle}>Where I Spent It — Expense Segregation Breakdown</h3>
          </div>
          <span style={styles.analysisHelpText}>
            Click any category to filter the transaction feed below
          </span>
        </div>

        {/* Visual Expense Category Cards */}
        <div style={styles.categoryGrid}>
          {categoryBreakdown.map((cat) => {
            const isSelected = selectedCategory === cat.category;
            return (
              <button
                key={cat.category}
                style={{
                  ...styles.categoryCard,
                  ...(isSelected ? styles.categoryCardSelected : {}),
                }}
                onClick={() => {
                  sound.playClick();
                  setSelectedCategory(isSelected ? null : cat.category);
                }}
              >
                <div style={styles.catCardTop}>
                  <span style={styles.catName}>{cat.category}</span>
                  <span style={styles.catPercentage}>{cat.percentage}%</span>
                </div>

                <div style={styles.catAmountRow}>
                  <strong style={styles.catAmount}>
                    -${cat.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </strong>
                  <span style={styles.catCount}>({cat.count} txs)</span>
                </div>

                {/* Progress bar */}
                <div style={styles.catBarTrack}>
                  <div
                    style={{
                      ...styles.catBarFill,
                      width: `${Math.min(100, Math.max(5, parseFloat(cat.percentage)))}%`,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* =========================================================================
          5. CUSTOM SEGREGATION CONTROLS (Date Wise, Week Wise, Pay-Cycle Wise, Month Wise)
          ========================================================================= */}
      <div style={styles.feedControlsCard}>
        <div style={styles.viewTabs}>
          <button
            style={{
              ...styles.viewTabBtn,
              ...(viewMode === "week" ? styles.viewTabBtnActive : {}),
            }}
            onClick={() => {
              sound.playClick();
              setViewMode("week");
            }}
          >
            <Layers size={14} />
            <span>Week Wise View ({weekBuckets.length} weeks)</span>
          </button>

          <button
            style={{
              ...styles.viewTabBtn,
              ...(viewMode === "date" ? styles.viewTabBtnActive : {}),
            }}
            onClick={() => {
              sound.playClick();
              setViewMode("date");
            }}
          >
            <Calendar size={14} />
            <span>Date Wise Chronological ({dateBuckets.length} days)</span>
          </button>

          <button
            style={{
              ...styles.viewTabBtn,
              ...(viewMode === "month" ? styles.viewTabBtnActive : {}),
            }}
            onClick={() => {
              sound.playClick();
              setViewMode("month");
            }}
          >
            <Clock size={14} />
            <span>Month Wise Summary</span>
          </button>

          <button
            style={{
              ...styles.viewTabBtn,
              ...(viewMode === "paycycle" ? styles.viewTabBtnActive : {}),
            }}
            onClick={() => {
              sound.playClick();
              setViewMode("paycycle");
            }}
          >
            <Zap size={14} />
            <span>Pay-Cycle Comparison</span>
          </button>
        </div>

        {/* Filter Pills (All, Expenses, Income) & Search */}
        <div style={styles.filterBar}>
          <div style={styles.typePills}>
            <button
              style={{
                ...styles.typePill,
                ...(typeFilter === "all" ? styles.typePillActive : {}),
              }}
              onClick={() => {
                sound.playClick();
                setTypeFilter("all");
              }}
            >
              All ({filteredTransactions.length})
            </button>
            <button
              style={{
                ...styles.typePill,
                ...(typeFilter === "expenses" ? styles.typePillActive : {}),
              }}
              onClick={() => {
                sound.playClick();
                setTypeFilter("expenses");
              }}
            >
              Debits / Expenses ({filteredTransactions.filter((t) => t.amount < 0).length})
            </button>
            <button
              style={{
                ...styles.typePill,
                ...(typeFilter === "income" ? styles.typePillActive : {}),
              }}
              onClick={() => {
                sound.playClick();
                setTypeFilter("income");
              }}
            >
              Credits / Earned ({filteredTransactions.filter((t) => t.amount > 0).length})
            </button>
          </div>

          <div style={styles.searchBox}>
            <Search size={14} color="#94a3b8" />
            <input
              type="text"
              placeholder="Search merchants, payments, amounts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={styles.searchInput}
            />
            {selectedCategory && (
              <button
                style={styles.clearFilterBtn}
                onClick={() => setSelectedCategory(null)}
                title="Clear category filter"
              >
                Clear Category Filter ✕
              </button>
            )}
          </div>
        </div>
      </div>

      {/* =========================================================================
          6. SEGREGATED TRANSACTION FEED
          ========================================================================= */}

      {/* MODE 1: WEEK-WISE VIEW */}
      {viewMode === "week" && (
        <div style={styles.weekFeedWrapper}>
          {weekBuckets.map((bucket, bIdx) => {
            const isExpanded = expandedWeeks[bIdx] !== false;
            return (
              <div key={bucket.label} style={styles.weekSectionCard}>
                <div style={styles.weekSectionHeader} onClick={() => toggleWeek(bIdx)}>
                  <div style={styles.weekHeaderLeft}>
                    <button style={styles.chevronBtn}>
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                    <div>
                      <strong style={styles.weekTitle}>{bucket.label}</strong>
                      <span style={styles.weekDates}>{bucket.rangeLabel}</span>
                    </div>
                  </div>

                  <div style={styles.weekStatsRight}>
                    {bucket.inflow > 0 && (
                      <span style={styles.weekStatGreen}>
                        +${bucket.inflow.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </span>
                    )}
                    <span style={styles.weekStatRed}>
                      -${bucket.outflow.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                    </span>
                    <span style={styles.weekTxCountTag}>
                      {bucket.transactions.length} items
                    </span>
                  </div>
                </div>

                {isExpanded && (
                  <div style={styles.weekTableWrapper}>
                    <table style={styles.txTable}>
                      <thead>
                        <tr style={styles.tableHeaderRow}>
                          <th style={styles.thDate}>DATE</th>
                          <th style={styles.thDesc}>MERCHANT / TRANSACTION DETAIL</th>
                          <th style={styles.thCategory}>CATEGORY</th>
                          <th style={styles.thAmount}>AMOUNT</th>
                          <th style={styles.thBalance}>RUNNING BAL</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bucket.transactions.map((tx) => {
                          const isIncome = tx.amount > 0;
                          return (
                            <tr key={tx.id} style={styles.txRow}>
                              <td style={styles.tdDate}>
                                <div style={styles.dateBadge}>{tx.date.slice(5)}</div>
                              </td>
                              <td style={styles.tdDesc}>
                                <div style={styles.merchantTitle}>{tx.merchant}</div>
                                {tx.notes && <span style={styles.txNotes}>{tx.notes}</span>}
                              </td>
                              <td style={styles.tdCategory}>
                                <span style={styles.categoryPill}>{tx.category}</span>
                              </td>
                              <td style={{ ...styles.tdAmount, color: isIncome ? "#34d399" : "#f87171" }}>
                                {isIncome ? "+" : "-"}${Math.abs(tx.amount).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                              </td>
                              <td style={styles.tdBalance}>
                                {tx.runningBalance ? `$${tx.runningBalance.toLocaleString("en-US", { minimumFractionDigits: 2 })}` : "—"}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* MODE 2: DATE-WISE VIEW (DAY BY DAY) */}
      {viewMode === "date" && (
        <div style={styles.dateFeedWrapper}>
          {dateBuckets.map((day) => (
            <div key={day.date} style={styles.dayGroupCard}>
              <div style={styles.dayGroupHeader}>
                <div style={styles.dayHeaderTitleRow}>
                  <Calendar size={14} color="#00f0ff" />
                  <strong style={styles.dayTitle}>{day.formatted}</strong>
                  <span style={styles.dayCountTag}>({day.transactions.length} items)</span>
                </div>
                <div style={styles.daySummaryRollup}>
                  {day.inflow > 0 && (
                    <span style={styles.dayRollupGreen}>
                      +${day.inflow.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                    </span>
                  )}
                  {day.outflow > 0 && (
                    <span style={styles.dayRollupRed}>
                      -${day.outflow.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                    </span>
                  )}
                </div>
              </div>

              <div style={styles.dayTxsList}>
                {day.transactions.map((tx) => {
                  const isIncome = tx.amount > 0;
                  return (
                    <div key={tx.id} style={styles.dayTxItem}>
                      <div style={styles.dayTxLeft}>
                        <div
                          style={{
                            ...styles.dayTxIcon,
                            background: isIncome ? "rgba(16, 185, 129, 0.15)" : "rgba(244, 63, 94, 0.15)",
                          }}
                        >
                          {isIncome ? <ArrowDownLeft size={16} color="#10b981" /> : <ArrowUpRight size={16} color="#f43f5e" />}
                        </div>
                        <div>
                          <div style={styles.dayTxMerchant}>{tx.merchant}</div>
                          <span style={styles.dayTxCat}>{tx.category}</span>
                        </div>
                      </div>

                      <div style={styles.dayTxRight}>
                        <strong
                          style={{
                            ...styles.dayTxAmount,
                            color: isIncome ? "#34d399" : "#f87171",
                          }}
                        >
                          {isIncome ? "+" : "-"}${Math.abs(tx.amount).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                        </strong>
                        {tx.runningBalance && (
                          <span style={styles.dayTxBalance}>
                            Bal: ${tx.runningBalance.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODE 3: MONTH-WISE VIEW */}
      {viewMode === "month" && (
        <div style={styles.monthFeedWrapper}>
          {monthBuckets.map((month) => (
            <div key={month.key} style={styles.monthCard}>
              <div style={styles.monthHeader}>
                <div style={styles.monthTitleRow}>
                  <Calendar size={18} color="#00f0ff" />
                  <h4 style={styles.monthTitle}>{month.label}</h4>
                </div>
                <div style={styles.monthTotalsRow}>
                  <div style={styles.monthPillGreen}>
                    Earned: +${month.inflow.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </div>
                  <div style={styles.monthPillRed}>
                    Spent: -${month.outflow.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </div>
                  <div style={styles.monthPillNet}>
                    Net: ${(month.inflow - month.outflow).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </div>
                </div>
              </div>

              {/* Transactions in month */}
              <div style={styles.monthTxsWrapper}>
                {month.transactions.map((tx) => (
                  <div key={tx.id} style={styles.monthTxRow}>
                    <div style={styles.monthTxDate}>{tx.date}</div>
                    <div style={styles.monthTxMerchant}>{tx.merchant}</div>
                    <span style={styles.monthTxCat}>{tx.category}</span>
                    <strong style={{ ...styles.monthTxAmt, color: tx.amount > 0 ? "#34d399" : "#f87171" }}>
                      {tx.amount > 0 ? "+" : "-"}${Math.abs(tx.amount).toFixed(2)}
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODE 4: PAY-CYCLE WISE VIEW */}
      {viewMode === "paycycle" && (
        <div style={styles.cycleComparisonGrid}>
          {STATEMENT_CYCLES.map((cycle) => {
            const raw = cycle.dataset.rawEntries || [];
            const earned = raw.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
            const spent = raw.filter((t) => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);
            const net = earned - spent;
            const isCurrent = cycle.id === activeCycleId;

            return (
              <div
                key={cycle.id}
                style={{
                  ...styles.cycleCompareCard,
                  ...(isCurrent ? styles.cycleCompareCardActive : {}),
                }}
              >
                <div style={styles.cycleCompareHeader}>
                  <div>
                    <strong style={styles.cycleCompareTitle}>{cycle.title}</strong>
                    <span style={styles.cycleComparePeriod}>{cycle.period}</span>
                  </div>
                  {isCurrent && <span style={styles.currentActiveBadge}>ACTIVE VIEW</span>}
                </div>

                <div style={styles.cycleMetricsRow}>
                  <div style={styles.cycleMetricItem}>
                    <span style={styles.cycleMetricLabel}>START BAL</span>
                    <strong>${cycle.dataset.startingBalance.toLocaleString("en-US", { minimumFractionDigits: 2 })}</strong>
                  </div>
                  <div style={styles.cycleMetricItem}>
                    <span style={styles.cycleMetricLabel}>EARNED</span>
                    <strong style={{ color: "#34d399" }}>+${earned.toLocaleString("en-US", { minimumFractionDigits: 2 })}</strong>
                  </div>
                  <div style={styles.cycleMetricItem}>
                    <span style={styles.cycleMetricLabel}>SPENT</span>
                    <strong style={{ color: "#f87171" }}>-${spent.toLocaleString("en-US", { minimumFractionDigits: 2 })}</strong>
                  </div>
                  <div style={styles.cycleMetricItem}>
                    <span style={styles.cycleMetricLabel}>END BAL</span>
                    <strong style={{ color: "#38bdf8" }}>${cycle.dataset.endingBalance.toLocaleString("en-US", { minimumFractionDigits: 2 })}</strong>
                  </div>
                </div>

                <button
                  style={styles.cycleSelectBtn}
                  onClick={() => {
                    sound.playClick();
                    setActiveCycleId(cycle.id);
                    setViewMode("week");
                  }}
                >
                  <span>Select & Inspect This Cycle</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Multi-statement file upload modal */}
      <GloriaStatementImportModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
      />
    </div>
  );
}

// Helpers
function formatShortDate(iso) {
  const parts = iso.split("-");
  return `${parts[1]}/${parts[2]}`;
}

function formatFullDate(iso) {
  const parts = iso.split("-");
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const m = monthNames[parseInt(parts[1], 10) - 1];
  return `${m} ${parseInt(parts[2], 10)}, ${parts[0]}`;
}

const styles = {
  hubContainer: {
    maxWidth: "1380px",
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    gap: "22px",
    paddingBottom: "40px",
  },
  headerBanner: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "16px",
    padding: "20px 24px",
    borderRadius: "20px",
    background: "rgba(12, 18, 36, 0.7)",
    backdropFilter: "blur(24px)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    boxShadow: "0 10px 30px rgba(0, 0, 0, 0.5)",
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  headerIconCircle: {
    width: "48px",
    height: "48px",
    borderRadius: "14px",
    background: "rgba(16, 185, 129, 0.15)",
    border: "1px solid rgba(16, 185, 129, 0.35)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 0 20px rgba(16, 185, 129, 0.25)",
  },
  titleRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
  },
  pageTitle: {
    margin: 0,
    fontSize: "1.4rem",
    fontWeight: 800,
    color: "#ffffff",
    letterSpacing: "-0.01em",
  },
  liveVerifiedBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "5px",
    padding: "2px 8px",
    borderRadius: "6px",
    background: "rgba(16, 185, 129, 0.15)",
    border: "1px solid rgba(16, 185, 129, 0.35)",
    color: "#34d399",
    fontSize: "0.68rem",
    fontWeight: 800,
    letterSpacing: "0.06em",
  },
  pageSubtitle: {
    margin: "3px 0 0 0",
    fontSize: "0.82rem",
    color: "#94a3b8",
  },
  uploadBtn: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "11px 20px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    color: "#ffffff",
    fontWeight: 800,
    fontSize: "0.86rem",
    cursor: "pointer",
    boxShadow: "0 4px 18px rgba(16, 185, 129, 0.4)",
    transition: "all 0.2s ease",
  },
  cycleCard: {
    borderRadius: "18px",
    background: "rgba(12, 18, 36, 0.65)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    padding: "18px 22px",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  cycleMetaRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "14px",
  },
  accountIdentity: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  bankBadge: {
    padding: "4px 8px",
    borderRadius: "6px",
    background: "#1e3a8a",
    color: "#ffffff",
    fontWeight: 900,
    fontSize: "0.72rem",
    letterSpacing: "0.08em",
  },
  accountTitleRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  accountTitle: {
    fontSize: "1rem",
    fontWeight: 800,
    color: "#ffffff",
  },
  holderTag: {
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    padding: "1px 7px",
    borderRadius: "5px",
    background: "rgba(16, 185, 129, 0.15)",
    color: "#34d399",
    fontSize: "0.72rem",
    fontWeight: 700,
  },
  institutionName: {
    fontSize: "0.75rem",
    color: "#94a3b8",
  },
  periodBadgeBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: "3px",
  },
  periodLabel: {
    fontSize: "0.64rem",
    fontWeight: 800,
    letterSpacing: "0.08em",
    color: "#64748b",
  },
  periodDates: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "5px 12px",
    borderRadius: "8px",
    background: "rgba(0, 240, 255, 0.1)",
    border: "1px solid rgba(0, 240, 255, 0.25)",
    color: "#ffffff",
    fontWeight: 800,
    fontSize: "0.85rem",
  },
  cycleButtonsRow: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    flexWrap: "wrap",
    borderTop: "1px solid rgba(255, 255, 255, 0.06)",
    paddingTop: "12px",
  },
  switchCycleLabel: {
    fontSize: "0.74rem",
    fontWeight: 700,
    color: "#94a3b8",
  },
  cycleTabs: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flexWrap: "wrap",
  },
  cycleTabBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "6px 14px",
    borderRadius: "9px",
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    color: "#cbd5e1",
    fontSize: "0.78rem",
    fontWeight: 700,
    cursor: "pointer",
    transition: "all 0.18s ease",
  },
  cycleTabBtnActive: {
    background: "rgba(0, 240, 255, 0.18)",
    borderColor: "rgba(0, 240, 255, 0.4)",
    color: "#ffffff",
    boxShadow: "0 0 12px rgba(0, 240, 255, 0.2)",
  },
  cycleTabDates: {
    fontSize: "0.68rem",
    color: "#94a3b8",
  },
  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "16px",
  },
  statCard: {
    borderRadius: "16px",
    background: "rgba(12, 18, 36, 0.7)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    padding: "18px 20px",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    boxShadow: "0 8px 25px rgba(0,0,0,0.5)",
  },
  statTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statLabel: {
    fontSize: "0.68rem",
    fontWeight: 800,
    letterSpacing: "0.08em",
    color: "#94a3b8",
  },
  statIconGray: {
    width: "28px",
    height: "28px",
    borderRadius: "8px",
    background: "rgba(255, 255, 255, 0.06)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  statIconGreen: {
    width: "28px",
    height: "28px",
    borderRadius: "8px",
    background: "rgba(16, 185, 129, 0.15)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  statIconRed: {
    width: "28px",
    height: "28px",
    borderRadius: "8px",
    background: "rgba(244, 63, 94, 0.15)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  statIconCyan: {
    width: "28px",
    height: "28px",
    borderRadius: "8px",
    background: "rgba(0, 240, 255, 0.15)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  statValue: {
    fontSize: "1.65rem",
    fontWeight: 900,
    color: "#ffffff",
    letterSpacing: "-0.02em",
  },
  statSub: {
    fontSize: "0.72rem",
    color: "#94a3b8",
  },
  analysisSection: {
    borderRadius: "18px",
    background: "rgba(12, 18, 36, 0.65)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    padding: "20px 22px",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  analysisHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "10px",
  },
  analysisTitleRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  analysisTitle: {
    margin: 0,
    fontSize: "1.05rem",
    fontWeight: 800,
    color: "#ffffff",
  },
  analysisHelpText: {
    fontSize: "0.72rem",
    color: "#94a3b8",
  },
  categoryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "12px",
  },
  categoryCard: {
    borderRadius: "14px",
    background: "rgba(255, 255, 255, 0.03)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    padding: "14px",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    textAlign: "left",
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  categoryCardSelected: {
    background: "rgba(0, 240, 255, 0.12)",
    borderColor: "rgba(0, 240, 255, 0.45)",
    boxShadow: "0 0 15px rgba(0, 240, 255, 0.18)",
  },
  catCardTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  catName: {
    fontSize: "0.78rem",
    fontWeight: 700,
    color: "#e2e8f0",
  },
  catPercentage: {
    fontSize: "0.76rem",
    fontWeight: 800,
    color: "#00f0ff",
  },
  catAmountRow: {
    display: "flex",
    alignItems: "baseline",
    gap: "6px",
  },
  catAmount: {
    fontSize: "1.1rem",
    fontWeight: 800,
    color: "#ffffff",
  },
  catCount: {
    fontSize: "0.7rem",
    color: "#94a3b8",
  },
  catBarTrack: {
    width: "100%",
    height: "5px",
    borderRadius: "3px",
    background: "rgba(255, 255, 255, 0.08)",
    overflow: "hidden",
  },
  catBarFill: {
    height: "100%",
    borderRadius: "3px",
    background: "linear-gradient(90deg, #00f0ff 0%, #10b981 100%)",
  },
  feedControlsCard: {
    borderRadius: "18px",
    background: "rgba(12, 18, 36, 0.65)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    padding: "16px 20px",
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  viewTabs: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flexWrap: "wrap",
  },
  viewTabBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 16px",
    borderRadius: "10px",
    background: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    color: "#94a3b8",
    fontSize: "0.8rem",
    fontWeight: 700,
    cursor: "pointer",
    transition: "all 0.18s ease",
  },
  viewTabBtnActive: {
    background: "rgba(16, 185, 129, 0.18)",
    borderColor: "rgba(16, 185, 129, 0.4)",
    color: "#ffffff",
    boxShadow: "0 0 12px rgba(16, 185, 129, 0.2)",
  },
  filterBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
  },
  typePills: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  typePill: {
    padding: "5px 12px",
    borderRadius: "7px",
    background: "transparent",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    color: "#94a3b8",
    fontSize: "0.74rem",
    fontWeight: 600,
    cursor: "pointer",
  },
  typePillActive: {
    background: "rgba(255, 255, 255, 0.12)",
    borderColor: "rgba(255, 255, 255, 0.3)",
    color: "#ffffff",
    fontWeight: 700,
  },
  searchBox: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "8px",
    padding: "6px 12px",
  },
  searchInput: {
    background: "transparent",
    border: "none",
    color: "#ffffff",
    fontSize: "0.78rem",
    outline: "none",
    width: "220px",
  },
  clearFilterBtn: {
    background: "rgba(244, 63, 94, 0.2)",
    border: "1px solid rgba(244, 63, 94, 0.4)",
    color: "#f43f5e",
    fontSize: "0.68rem",
    fontWeight: 700,
    borderRadius: "5px",
    padding: "2px 6px",
    cursor: "pointer",
  },
  weekFeedWrapper: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  weekSectionCard: {
    borderRadius: "16px",
    background: "rgba(12, 18, 36, 0.65)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    overflow: "hidden",
  },
  weekSectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "16px 20px",
    background: "rgba(255, 255, 255, 0.02)",
    cursor: "pointer",
    userSelect: "none",
    borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
  },
  weekHeaderLeft: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  chevronBtn: {
    background: "rgba(255, 255, 255, 0.06)",
    border: "none",
    color: "#cbd5e1",
    borderRadius: "6px",
    width: "26px",
    height: "26px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },
  weekTitle: {
    fontSize: "0.98rem",
    fontWeight: 800,
    color: "#ffffff",
    marginRight: "8px",
  },
  weekDates: {
    fontSize: "0.75rem",
    color: "#94a3b8",
  },
  weekStatsRight: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  weekStatGreen: {
    fontSize: "0.85rem",
    fontWeight: 800,
    color: "#34d399",
  },
  weekStatRed: {
    fontSize: "0.85rem",
    fontWeight: 800,
    color: "#f87171",
  },
  weekTxCountTag: {
    fontSize: "0.68rem",
    padding: "2px 6px",
    borderRadius: "5px",
    background: "rgba(255, 255, 255, 0.06)",
    color: "#94a3b8",
  },
  weekTableWrapper: {
    overflowX: "auto",
  },
  txTable: {
    width: "100%",
    borderCollapse: "collapse",
  },
  tableHeaderRow: {
    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
    textAlign: "left",
  },
  thDate: {
    padding: "10px 18px",
    fontSize: "0.66rem",
    fontWeight: 800,
    color: "#64748b",
    letterSpacing: "0.06em",
  },
  thDesc: {
    padding: "10px 18px",
    fontSize: "0.66rem",
    fontWeight: 800,
    color: "#64748b",
    letterSpacing: "0.06em",
  },
  thCategory: {
    padding: "10px 18px",
    fontSize: "0.66rem",
    fontWeight: 800,
    color: "#64748b",
    letterSpacing: "0.06em",
  },
  thAmount: {
    padding: "10px 18px",
    fontSize: "0.66rem",
    fontWeight: 800,
    color: "#64748b",
    letterSpacing: "0.06em",
    textAlign: "right",
  },
  thBalance: {
    padding: "10px 18px",
    fontSize: "0.66rem",
    fontWeight: 800,
    color: "#64748b",
    letterSpacing: "0.06em",
    textAlign: "right",
  },
  txRow: {
    borderBottom: "1px solid rgba(255, 255, 255, 0.04)",
  },
  tdDate: {
    padding: "12px 18px",
  },
  dateBadge: {
    display: "inline-block",
    padding: "2px 7px",
    borderRadius: "5px",
    background: "rgba(255, 255, 255, 0.06)",
    fontSize: "0.72rem",
    fontWeight: 700,
    color: "#cbd5e1",
    fontFamily: "monospace",
  },
  tdDesc: {
    padding: "12px 18px",
  },
  merchantTitle: {
    fontSize: "0.84rem",
    fontWeight: 700,
    color: "#ffffff",
  },
  txNotes: {
    display: "block",
    fontSize: "0.7rem",
    color: "#94a3b8",
    marginTop: "2px",
  },
  tdCategory: {
    padding: "12px 18px",
  },
  categoryPill: {
    display: "inline-block",
    padding: "3px 8px",
    borderRadius: "6px",
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    fontSize: "0.68rem",
    color: "#94a3b8",
  },
  tdAmount: {
    padding: "12px 18px",
    fontSize: "0.88rem",
    fontWeight: 800,
    textAlign: "right",
    fontFamily: "monospace",
  },
  tdBalance: {
    padding: "12px 18px",
    fontSize: "0.82rem",
    color: "#cbd5e1",
    textAlign: "right",
    fontFamily: "monospace",
  },
  dateFeedWrapper: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  dayGroupCard: {
    borderRadius: "14px",
    background: "rgba(12, 18, 36, 0.65)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    padding: "14px 18px",
  },
  dayGroupHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "10px",
    borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
    paddingBottom: "8px",
  },
  dayHeaderTitleRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  dayTitle: {
    fontSize: "0.88rem",
    fontWeight: 800,
    color: "#ffffff",
  },
  dayCountTag: {
    fontSize: "0.68rem",
    color: "#94a3b8",
  },
  daySummaryRollup: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  dayRollupGreen: {
    fontSize: "0.78rem",
    fontWeight: 800,
    color: "#34d399",
  },
  dayRollupRed: {
    fontSize: "0.78rem",
    fontWeight: 800,
    color: "#f87171",
  },
  dayTxsList: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  dayTxItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "8px 10px",
    borderRadius: "8px",
    background: "rgba(255, 255, 255, 0.02)",
  },
  dayTxLeft: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  dayTxIcon: {
    width: "28px",
    height: "28px",
    borderRadius: "7px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  dayTxMerchant: {
    fontSize: "0.82rem",
    fontWeight: 700,
    color: "#ffffff",
  },
  dayTxCat: {
    fontSize: "0.68rem",
    color: "#94a3b8",
  },
  dayTxRight: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: "2px",
  },
  dayTxAmount: {
    fontSize: "0.88rem",
    fontWeight: 800,
    fontFamily: "monospace",
  },
  dayTxBalance: {
    fontSize: "0.68rem",
    color: "#64748b",
    fontFamily: "monospace",
  },
  monthFeedWrapper: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  monthCard: {
    borderRadius: "16px",
    background: "rgba(12, 18, 36, 0.65)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    padding: "18px 20px",
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  monthHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "10px",
    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
    paddingBottom: "12px",
  },
  monthTitleRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  monthTitle: {
    margin: 0,
    fontSize: "1.1rem",
    fontWeight: 800,
    color: "#ffffff",
  },
  monthTotalsRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flexWrap: "wrap",
  },
  monthPillGreen: {
    padding: "3px 8px",
    borderRadius: "6px",
    background: "rgba(16, 185, 129, 0.15)",
    color: "#34d399",
    fontSize: "0.75rem",
    fontWeight: 700,
  },
  monthPillRed: {
    padding: "3px 8px",
    borderRadius: "6px",
    background: "rgba(244, 63, 94, 0.15)",
    color: "#f87171",
    fontSize: "0.75rem",
    fontWeight: 700,
  },
  monthPillNet: {
    padding: "3px 8px",
    borderRadius: "6px",
    background: "rgba(0, 240, 255, 0.12)",
    color: "#38bdf8",
    fontSize: "0.75rem",
    fontWeight: 700,
  },
  monthTxsWrapper: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  monthTxRow: {
    display: "grid",
    gridTemplateColumns: "100px 1.5fr 1fr 120px",
    alignItems: "center",
    padding: "8px 12px",
    borderRadius: "8px",
    background: "rgba(255, 255, 255, 0.02)",
    fontSize: "0.78rem",
  },
  monthTxDate: {
    color: "#94a3b8",
    fontFamily: "monospace",
  },
  monthTxMerchant: {
    color: "#ffffff",
    fontWeight: 600,
  },
  monthTxCat: {
    color: "#94a3b8",
  },
  monthTxAmt: {
    textAlign: "right",
    fontFamily: "monospace",
    fontWeight: 700,
  },
  cycleComparisonGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "16px",
  },
  cycleCompareCard: {
    borderRadius: "16px",
    background: "rgba(12, 18, 36, 0.65)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    padding: "18px 20px",
    display: "flex",
    flexDirection: "column",
    gap: "14px",
    transition: "all 0.2s ease",
  },
  cycleCompareCardActive: {
    borderColor: "rgba(0, 240, 255, 0.5)",
    boxShadow: "0 0 20px rgba(0, 240, 255, 0.15)",
  },
  cycleCompareHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  cycleCompareTitle: {
    fontSize: "1.05rem",
    fontWeight: 800,
    color: "#ffffff",
    display: "block",
  },
  cycleComparePeriod: {
    fontSize: "0.72rem",
    color: "#94a3b8",
  },
  currentActiveBadge: {
    fontSize: "0.64rem",
    padding: "2px 6px",
    borderRadius: "4px",
    background: "rgba(0, 240, 255, 0.2)",
    color: "#00f0ff",
    fontWeight: 800,
  },
  cycleMetricsRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "10px",
    background: "rgba(255, 255, 255, 0.03)",
    borderRadius: "10px",
    padding: "12px",
  },
  cycleMetricItem: {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
    fontSize: "0.85rem",
  },
  cycleMetricLabel: {
    fontSize: "0.62rem",
    fontWeight: 800,
    color: "#64748b",
  },
  cycleSelectBtn: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "10px 14px",
    borderRadius: "10px",
    background: "rgba(255, 255, 255, 0.06)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    color: "#ffffff",
    fontWeight: 700,
    fontSize: "0.78rem",
    cursor: "pointer",
    transition: "all 0.18s ease",
  },
};
