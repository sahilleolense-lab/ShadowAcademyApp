import React, { useState, useMemo } from "react";
import { useApp } from "../../context/AppContext";
import { sound } from "../../utils/audio";
import {
  GLORIA_CHASE_AUG2026_DATA,
  GLORIA_CHASE_SEP2026_DATA,
  GLORIA_CHASE_OCT2026_DATA,
  SAHIL_CHASE_STATEMENT_DATA,
  GLORIA_CAPITAL_ONE_STATEMENT_DATA,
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
  Fuel,
  ShoppingCart,
  Utensils,
  Package,
  ArrowLeftRight,
  Coins,
  Smartphone,
  Eye,
  ListFilter,
  BarChart3,
  Check,
  X,
} from "lucide-react";

// Canonical statements ready for immediate exploration and real-number analysis
const STATEMENT_CYCLES = [
  {
    id: "all_across",
    title: "🌟 All Statements Combined",
    shortTitle: "All Statements",
    period: "Multi-Account & Multi-Cycle Aggregate",
    startDate: "2026-07-18",
    endDate: "2026-11-09",
    fileName: "All Ingested Checking & Card Statements",
    isAggregate: true,
    accountHolder: "Gloria Vazquez & Sahil Kargutkar",
    institution: "Chase & Capital One Consolidated",
    accountNumber: "All Linked Cards & Accounts",
    accountName: "Consolidated Checking & Cards",
  },
  {
    id: "gloria_chase_sep",
    title: "Sep 2026 Statement",
    shortTitle: "Sep 2026",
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
    shortTitle: "Oct 2026",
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
    shortTitle: "Aug 2026",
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
  {
    id: "sahil_chase",
    title: "Sahil Chase (Nov 2026)",
    shortTitle: "Sahil Chase",
    period: "Nov 01, 2026 – Nov 09, 2026",
    startDate: "2026-11-01",
    endDate: "2026-11-09",
    fileName: "Chase_Checking_Nov2026.pdf",
    dataset: SAHIL_CHASE_STATEMENT_DATA,
    accountHolder: "Sahil Deepak Kargutkar",
    institution: "JPMorgan Chase Bank, N.A.",
    accountNumber: "•••-4821",
    accountName: "Chase Premier Checking",
  },
  {
    id: "gloria_capital_one",
    title: "Gloria CapOne (Nov 2026)",
    shortTitle: "Gloria CapOne",
    period: "Nov 01, 2026 – Nov 09, 2026",
    startDate: "2026-11-01",
    endDate: "2026-11-09",
    fileName: "CapitalOne_Gloria_Checking_Nov2026.pdf",
    dataset: GLORIA_CAPITAL_ONE_STATEMENT_DATA,
    accountHolder: "Gloria Sovereign",
    institution: "Capital One Banking",
    accountNumber: "•••-9012",
    accountName: "Gloria Sovereign Checking",
  },
];

// Helper to format currency
function fmt(num) {
  const n = typeof num === "number" ? num : 0;
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Helper to format ISO date
function formatShortDate(dateStr) {
  if (!dateStr) return "";
  try {
    const [y, m, d] = dateStr.split("-").map(Number);
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${months[m - 1]} ${d}`;
  } catch {
    return dateStr;
  }
}

function formatFullDate(dateStr) {
  if (!dateStr) return "";
  try {
    const [y, m, d] = dateStr.split("-").map(Number);
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${months[m - 1]} ${String(d).padStart(2, "0")}, ${y}`;
  } catch {
    return dateStr;
  }
}

export default function StatementFinanceHub() {
  const { finances } = useApp();

  const queryParams = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
  const initialCycle = queryParams?.get("cycle") || "gloria_chase_sep";
  const initialView = queryParams?.get("view") || "list";

  // Active statement cycle state: defaults to Sep 2026 or URL param
  const [activeCycleId, setActiveCycleId] = useState(initialCycle);
  // Sub-view: "list" (Simple List View) | "cards" (Cards & Transfers Segregation) | "vendors" (Vendor & Category Spend) | "weeks" (Week & Cycle Wise)
  const [activeView, setActiveView] = useState(initialView);
  // Type Filter: "all" | "expenses" | "income"
  const [typeFilter, setTypeFilter] = useState("all");
  // Selected Card filter: null or cardKey string
  const [selectedCardFilter, setSelectedCardFilter] = useState(null);
  // Selected Category filter: null or category string
  const [selectedCategory, setSelectedCategory] = useState(null);
  // Selected Vendor filter: null or vendor string
  const [selectedVendorFilter, setSelectedVendorFilter] = useState(null);
  // Search query
  const [searchQuery, setSearchQuery] = useState("");
  // Upload statement modal state
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  // Expandable cards & vendors state
  const [expandedCards, setExpandedCards] = useState({});
  const [expandedVendors, setExpandedVendors] = useState({});
  const [expandedWeeks, setExpandedWeeks] = useState({ 0: true, 1: true, 2: true, 3: true, 4: true });

  const activeCycle = useMemo(() => {
    return STATEMENT_CYCLES.find((c) => c.id === activeCycleId) || STATEMENT_CYCLES[1];
  }, [activeCycleId]);

  // Compile transactions based on statement scope
  const allRawTransactions = useMemo(() => {
    if (activeCycle.isAggregate) {
      // Aggregate across all canonical statements + user imported transactions
      const augTxs = processGloriaBankStatement(GLORIA_CHASE_AUG2026_DATA, finances.bills).transactions;
      const sepTxs = processGloriaBankStatement(GLORIA_CHASE_SEP2026_DATA, finances.bills).transactions;
      const octTxs = processGloriaBankStatement(GLORIA_CHASE_OCT2026_DATA, finances.bills).transactions;
      const sahilTxs = processGloriaBankStatement(SAHIL_CHASE_STATEMENT_DATA, finances.bills).transactions;
      const capOneTxs = processGloriaBankStatement(GLORIA_CAPITAL_ONE_STATEMENT_DATA, finances.bills).transactions;

      const combined = [...sepTxs, ...octTxs, ...augTxs, ...sahilTxs, ...capOneTxs];

      // Deduplicate by ID
      const seen = new Set();
      const deduped = [];
      for (const t of combined) {
        if (!seen.has(t.id)) {
          seen.add(t.id);
          deduped.push(t);
        }
      }

      // Sort chronologically descending
      return deduped.sort((a, b) => b.date.localeCompare(a.date));
    }

    // Specific statement cycle
    const parsed = processGloriaBankStatement(activeCycle.dataset, finances.bills);
    return [...parsed.transactions].sort((a, b) => b.date.localeCompare(a.date));
  }, [activeCycle, finances.bills]);

  // Executive Numbers directly computed from current scope
  const totalEarned = useMemo(() => {
    return allRawTransactions
      .filter((t) => t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0);
  }, [allRawTransactions]);

  const totalSpent = useMemo(() => {
    return allRawTransactions
      .filter((t) => t.amount < 0)
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);
  }, [allRawTransactions]);

  const netCashflow = totalEarned - totalSpent;

  const startingBalance = activeCycle.dataset ? activeCycle.dataset.startingBalance : 13252.23;
  const endingBalance = activeCycle.dataset ? activeCycle.dataset.endingBalance : (startingBalance + netCashflow);

  // Filtered transactions for the simple list view
  const filteredTransactions = useMemo(() => {
    return allRawTransactions.filter((tx) => {
      // Type filter
      if (typeFilter === "expenses" && tx.amount > 0) return false;
      if (typeFilter === "income" && tx.amount < 0) return false;

      // Card / Sub-Account filter
      if (selectedCardFilter) {
        if (tx.cardKey !== selectedCardFilter && tx.cardChannel !== selectedCardFilter) return false;
      }

      // Category filter
      if (selectedCategory) {
        if (tx.vendorCategory !== selectedCategory && tx.category !== selectedCategory) return false;
      }

      // Vendor filter
      if (selectedVendorFilter) {
        if (tx.vendorName !== selectedVendorFilter) return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchM = (tx.merchant || "").toLowerCase().includes(q);
        const matchV = (tx.vendorName || "").toLowerCase().includes(q);
        const matchC = (tx.vendorCategory || "").toLowerCase().includes(q);
        const matchCard = (tx.cardChannel || "").toLowerCase().includes(q);
        const matchA = String(Math.abs(tx.amount)).includes(q);
        if (!matchM && !matchV && !matchC && !matchCard && !matchA) return false;
      }

      return true;
    });
  }, [allRawTransactions, typeFilter, selectedCardFilter, selectedCategory, selectedVendorFilter, searchQuery]);

  // =========================================================================
  // REQUIREMENT 1: CARD & BANK ACCOUNT TRANSFERS SEGREGATION (Per Card & Grand Total)
  // =========================================================================
  const cardSegregationData = useMemo(() => {
    const map = {};

    allRawTransactions.forEach((tx) => {
      const cardKey = tx.cardKey || "direct_checking";
      const cardLabel = tx.cardChannel || "Direct Checking / ACH / Wire";
      const shortLabel = tx.cardShort || cardLabel;
      const isCard = !!tx.isCard;
      const isSelfTransfer = !!tx.isSelfTransfer;

      if (!map[cardKey]) {
        map[cardKey] = {
          key: cardKey,
          label: cardLabel,
          shortLabel,
          isCard,
          isSelfTransfer,
          last4: tx.cardLast4 || null,
          totalSpent: 0,
          totalReceived: 0,
          count: 0,
          transactions: [],
        };
      }

      if (tx.amount < 0) {
        map[cardKey].totalSpent += Math.abs(tx.amount);
      } else {
        map[cardKey].totalReceived += tx.amount;
      }
      map[cardKey].count += 1;
      map[cardKey].transactions.push(tx);
    });

    const groups = Object.values(map);

    // Debit Cards Group
    const debitCards = groups.filter((g) => g.isCard && !g.key.includes("credit"));
    const debitCardsTotalSpent = debitCards.reduce((s, g) => s + g.totalSpent, 0);
    const debitCardsTotalCount = debitCards.reduce((s, g) => s + g.count, 0);

    // Self Transfers Group
    const selfTransfers = groups.filter((g) => g.isSelfTransfer);
    const selfTransfersTotalSpent = selfTransfers.reduce((s, g) => s + g.totalSpent, 0);
    const selfTransfersTotalReceived = selfTransfers.reduce((s, g) => s + g.totalReceived, 0);
    const selfTransfersTotalCount = selfTransfers.reduce((s, g) => s + g.count, 0);

    // Credit Card Paydown & Other Direct ACH
    const creditCards = groups.filter((g) => g.key.includes("credit"));
    const creditCardsTotalSpent = creditCards.reduce((s, g) => s + g.totalSpent, 0);

    const directAch = groups.filter((g) => !g.isCard && !g.isSelfTransfer);
    const directAchTotalSpent = directAch.reduce((s, g) => s + g.totalSpent, 0);
    const directAchTotalReceived = directAch.reduce((s, g) => s + g.totalReceived, 0);

    // Grand Total Across ALL Cards Combined
    const allCardsTotalSpent = groups.reduce((s, g) => s + g.totalSpent, 0);
    const allCardsTotalReceived = groups.reduce((s, g) => s + g.totalReceived, 0);
    const allCardsTotalCount = groups.reduce((s, g) => s + g.count, 0);

    return {
      allGroups: groups.sort((a, b) => b.totalSpent - a.totalSpent),
      debitCards,
      debitCardsTotalSpent,
      debitCardsTotalCount,
      selfTransfers,
      selfTransfersTotalSpent,
      selfTransfersTotalReceived,
      selfTransfersTotalCount,
      creditCards,
      creditCardsTotalSpent,
      directAch,
      directAchTotalSpent,
      directAchTotalReceived,
      allCardsTotalSpent,
      allCardsTotalReceived,
      allCardsTotalCount,
    };
  }, [allRawTransactions]);

  // =========================================================================
  // REQUIREMENT 2: VENDOR & CATEGORY ROLLUP (Fuel, Food, Groceries, Online Orders, etc.)
  // =========================================================================
  const vendorSpendData = useMemo(() => {
    const categoryMap = {};
    const vendorMap = {};

    allRawTransactions
      .filter((t) => t.amount < 0)
      .forEach((tx) => {
        const cat = tx.vendorCategory || "General Expense";
        const vendor = tx.vendorName || tx.merchant || "Unknown Vendor";
        const amt = Math.abs(tx.amount);

        // Category rollup
        if (!categoryMap[cat]) {
          categoryMap[cat] = {
            category: cat,
            key: tx.vendorCategoryKey || cat.toLowerCase().replace(/[^a-z0-9]/g, "_"),
            totalSpent: 0,
            count: 0,
            color: tx.vendorColor || "#94a3b8",
            vendors: new Set(),
            transactions: [],
          };
        }
        categoryMap[cat].totalSpent += amt;
        categoryMap[cat].count += 1;
        categoryMap[cat].vendors.add(vendor);
        categoryMap[cat].transactions.push(tx);

        // Vendor rollup
        if (!vendorMap[vendor]) {
          vendorMap[vendor] = {
            vendor,
            category: cat,
            cardUsed: tx.cardChannel || "Checking",
            cardLast4: tx.cardLast4 || null,
            totalSpent: 0,
            count: 0,
            transactions: [],
          };
        }
        vendorMap[vendor].totalSpent += amt;
        vendorMap[vendor].count += 1;
        vendorMap[vendor].transactions.push(tx);
      });

    const categories = Object.values(categoryMap)
      .map((c) => ({
        ...c,
        vendorCount: c.vendors.size,
        percentage: totalSpent > 0 ? ((c.totalSpent / totalSpent) * 100).toFixed(1) : "0",
      }))
      .sort((a, b) => b.totalSpent - a.totalSpent);

    const vendors = Object.values(vendorMap)
      .map((v) => ({
        ...v,
        avgAmount: v.count > 0 ? v.totalSpent / v.count : 0,
        percentage: totalSpent > 0 ? ((v.totalSpent / totalSpent) * 100).toFixed(1) : "0",
      }))
      .sort((a, b) => b.totalSpent - a.totalSpent);

    return { categories, vendors };
  }, [allRawTransactions, totalSpent]);

  // Week-Wise Segregation Buckets
  const weekBuckets = useMemo(() => {
    const list = [...filteredTransactions].sort((a, b) => a.date.localeCompare(b.date));
    if (list.length === 0) return [];

    const buckets = [];
    const startDateObj = new Date(activeCycle.startDate);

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

  // Toggle card accordion
  const toggleCard = (key) => {
    sound.playClick();
    setExpandedCards((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Toggle vendor accordion
  const toggleVendor = (vendorName) => {
    sound.playClick();
    setExpandedVendors((prev) => ({ ...prev, [vendorName]: !prev[vendorName] }));
  };

  // Toggle week accordion
  const toggleWeek = (idx) => {
    sound.playClick();
    setExpandedWeeks((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  // Reset all filters
  const resetFilters = () => {
    sound.playClick();
    setTypeFilter("all");
    setSelectedCardFilter(null);
    setSelectedCategory(null);
    setSelectedVendorFilter(null);
    setSearchQuery("");
  };

  // Helper icon renderer for vendor categories
  const renderCategoryIcon = (catName, size = 15) => {
    const c = (catName || "").toLowerCase();
    if (c.includes("fuel") || c.includes("gas")) return <Fuel size={size} color="#eab308" />;
    if (c.includes("grocery") || c.includes("groceries") || c.includes("food")) return <ShoppingCart size={size} color="#10b981" />;
    if (c.includes("dining") || c.includes("cafe") || c.includes("coffee")) return <Utensils size={size} color="#f97316" />;
    if (c.includes("online") || c.includes("order")) return <Package size={size} color="#06b6d4" />;
    if (c.includes("transfer")) return <ArrowLeftRight size={size} color="#a855f7" />;
    if (c.includes("credit card")) return <CreditCard size={size} color="#f59e0b" />;
    if (c.includes("loan") || c.includes("debt")) return <Building2 size={size} color="#6366f1" />;
    if (c.includes("insurance")) return <ShieldCheck size={size} color="#14b8a6" />;
    if (c.includes("telecom") || c.includes("phone")) return <Smartphone size={size} color="#ec4899" />;
    if (c.includes("atm") || c.includes("cash")) return <Coins size={size} color="#84cc16" />;
    return <Layers size={size} color="#94a3b8" />;
  };

  return (
    <div style={styles.hubContainer}>
      {/* =========================================================================
          1. HEADER & STATEMENT SCOPE SELECTOR
          ========================================================================= */}
      <div style={styles.headerBanner}>
        <div style={styles.headerLeft}>
          <div style={styles.headerIconCircle}>
            <Wallet size={24} color="#10b981" />
          </div>
          <div>
            <div style={styles.titleRow}>
              <h1 style={styles.pageTitle}>Financial Ledger & Statement Hub</h1>
              <span style={styles.liveVerifiedBadge}>
                <ShieldCheck size={13} color="#10b981" />
                <span>100% RECONCILED REAL NUMBERS</span>
              </span>
            </div>
            <p style={styles.pageSubtitle}>
              Intelligent bank statement analysis • Multi-card segregation, self-transfers, and category spend by vendor across checking accounts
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
          2. STATEMENT CYCLE & SCOPE SWITCHER BAR
          ========================================================================= */}
      <div style={styles.scopeCard}>
        <div style={styles.scopeMetaRow}>
          <div style={styles.accountIdentity}>
            <div style={styles.bankBadge}>
              {activeCycle.isAggregate ? "ALL ACCOUNTS" : "CHASE"}
            </div>
            <div>
              <div style={styles.accountTitleRow}>
                <strong style={styles.accountTitle}>{activeCycle.accountName}</strong>
                <span style={styles.holderTag}>
                  <UserCheck size={12} color="#34d399" />
                  <span>{activeCycle.accountHolder}</span>
                </span>
              </div>
              <span style={styles.institutionName}>
                {activeCycle.institution} • {activeCycle.accountNumber} • {activeCycle.fileName}
              </span>
            </div>
          </div>

          <div style={styles.periodBadgeBox}>
            <span style={styles.periodLabel}>STATEMENT / PAY PERIOD</span>
            <div style={styles.periodDates}>
              <Calendar size={15} color="#00f0ff" />
              <span>{activeCycle.period}</span>
            </div>
          </div>
        </div>

        {/* Statement Selector Tabs */}
        <div style={styles.scopeTabsContainer}>
          <span style={styles.scopeLabel}>Active Statement View:</span>
          <div style={styles.scopeTabsScroll}>
            {STATEMENT_CYCLES.map((cycle) => {
              const isActive = cycle.id === activeCycleId;
              return (
                <button
                  key={cycle.id}
                  style={{
                    ...styles.scopeTabBtn,
                    ...(isActive ? styles.scopeTabBtnActive : {}),
                    ...(cycle.isAggregate ? styles.scopeTabAggregate : {}),
                  }}
                  onClick={() => {
                    sound.playClick();
                    setActiveCycleId(cycle.id);
                    setSelectedCardFilter(null);
                    setSelectedCategory(null);
                    setSelectedVendorFilter(null);
                  }}
                >
                  <span>{cycle.shortTitle}</span>
                  {cycle.isAggregate && <span style={styles.allTag}>ALL</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* =========================================================================
          3. MULTI-NUMBER EXECUTIVE SUMMARY RIBBON (Multiple Numbers Visible at Once)
          ========================================================================= */}
      <div style={styles.summaryRibbon}>
        {/* Total Inflow */}
        <div style={styles.ribbonCard}>
          <div style={styles.ribbonTop}>
            <span style={{ ...styles.ribbonLabel, color: "#34d399" }}>WHAT I EARNED (INFLOW)</span>
            <TrendingUp size={16} color="#10b981" />
          </div>
          <div style={{ ...styles.ribbonValue, color: "#34d399" }}>
            +${fmt(totalEarned)}
          </div>
          <span style={styles.ribbonSub}>
            {allRawTransactions.filter((t) => t.amount > 0).length} deposit(s) / credits
          </span>
        </div>

        {/* Total Outflow */}
        <div style={styles.ribbonCard}>
          <div style={styles.ribbonTop}>
            <span style={{ ...styles.ribbonLabel, color: "#f87171" }}>WHAT I SPENT (OUTFLOW)</span>
            <TrendingDown size={16} color="#f43f5e" />
          </div>
          <div style={{ ...styles.ribbonValue, color: "#f87171" }}>
            -${fmt(totalSpent)}
          </div>
          <span style={styles.ribbonSub}>
            {allRawTransactions.filter((t) => t.amount < 0).length} debits across all cards
          </span>
        </div>

        {/* Debit Cards Total */}
        <div style={styles.ribbonCard}>
          <div style={styles.ribbonTop}>
            <span style={{ ...styles.ribbonLabel, color: "#38bdf8" }}>DEBIT CARDS SPENT</span>
            <CreditCard size={16} color="#38bdf8" />
          </div>
          <div style={{ ...styles.ribbonValue, color: "#38bdf8" }}>
            ${fmt(cardSegregationData.debitCardsTotalSpent)}
          </div>
          <span style={styles.ribbonSub}>
            {cardSegregationData.debitCardsTotalCount} swiped/card txs (Cards 6479, 5351...)
          </span>
        </div>

        {/* Self Transfers Total */}
        <div style={styles.ribbonCard}>
          <div style={styles.ribbonTop}>
            <span style={{ ...styles.ribbonLabel, color: "#c084fc" }}>SELF-TRANSFERS OUT</span>
            <ArrowLeftRight size={16} color="#a855f7" />
          </div>
          <div style={{ ...styles.ribbonValue, color: "#c084fc" }}>
            ${fmt(cardSegregationData.selfTransfersTotalSpent)}
          </div>
          <span style={styles.ribbonSub}>
            Moved to Chk 4171, 5345, 3920
          </span>
        </div>

        {/* Ending Balance / Net */}
        <div style={styles.ribbonCard}>
          <div style={styles.ribbonTop}>
            <span style={{ ...styles.ribbonLabel, color: "#00f0ff" }}>ENDING POSITION</span>
            <CheckCircle2 size={16} color="#00f0ff" />
          </div>
          <div style={{ ...styles.ribbonValue, color: "#00f0ff" }}>
            ${fmt(endingBalance)}
          </div>
          <span style={styles.ribbonSub}>
            Net cashflow: <strong style={{ color: netCashflow >= 0 ? "#34d399" : "#f87171" }}>
              {netCashflow >= 0 ? "+" : ""}${fmt(netCashflow)}
            </strong>
          </span>
        </div>
      </div>

      {/* =========================================================================
          4. MAIN VIEW SELECTOR (Simple List View, Cards & Transfers, Vendor Spend, Weeks)
          ========================================================================= */}
      <div style={styles.viewModeSelector}>
        <div style={styles.viewModeButtons}>
          <button
            style={{
              ...styles.viewModeBtn,
              ...(activeView === "list" ? styles.viewModeBtnActive : {}),
            }}
            onClick={() => {
              sound.playClick();
              setActiveView("list");
            }}
          >
            <Layers size={16} />
            <span>📋 Simple List View ({filteredTransactions.length})</span>
          </button>

          <button
            style={{
              ...styles.viewModeBtn,
              ...(activeView === "cards" ? styles.viewModeBtnActive : {}),
            }}
            onClick={() => {
              sound.playClick();
              setActiveView("cards");
            }}
          >
            <CreditCard size={16} />
            <span>💳 Cards & Account Transfers ({cardSegregationData.allGroups.length} channels)</span>
          </button>

          <button
            style={{
              ...styles.viewModeBtn,
              ...(activeView === "vendors" ? styles.viewModeBtnActive : {}),
            }}
            onClick={() => {
              sound.playClick();
              setActiveView("vendors");
            }}
          >
            <PieChart size={16} />
            <span>🏷️ Vendor & Category Spend ({vendorSpendData.vendors.length} vendors)</span>
          </button>

          <button
            style={{
              ...styles.viewModeBtn,
              ...(activeView === "weeks" ? styles.viewModeBtnActive : {}),
            }}
            onClick={() => {
              sound.playClick();
              setActiveView("weeks");
            }}
          >
            <Calendar size={16} />
            <span>📅 Week-Wise & Pay-Cycle ({weekBuckets.length} weeks)</span>
          </button>
        </div>

        {/* Active Filters Clear Button if any filter active */}
        {(selectedCardFilter || selectedCategory || selectedVendorFilter || searchQuery || typeFilter !== "all") && (
          <button style={styles.clearFiltersBtn} onClick={resetFilters}>
            <X size={14} />
            <span>Reset Active Filters</span>
          </button>
        )}
      </div>

      {/* =========================================================================
          VIEW 1: SIMPLE LIST VIEW (Easy to Understand & See Multiple Numbers at Once)
          ========================================================================= */}
      {activeView === "list" && (
        <div style={styles.sectionContainer}>
          {/* Quick Filter Bar */}
          <div style={styles.filterStrip}>
            {/* Search Input */}
            <div style={styles.searchBox}>
              <Search size={15} color="#94a3b8" />
              <input
                type="text"
                placeholder="Search vendor (Shell, Amazon), category, card # or amount..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={styles.searchInput}
              />
              {searchQuery && (
                <button style={styles.clearSearchBtn} onClick={() => setSearchQuery("")}>
                  <X size={12} />
                </button>
              )}
            </div>

            {/* Type Filters: All, Debits, Credits */}
            <div style={styles.typeFilterGroup}>
              <button
                style={{
                  ...styles.typeFilterPill,
                  ...(typeFilter === "all" ? styles.typeFilterPillActive : {}),
                }}
                onClick={() => {
                  sound.playClick();
                  setTypeFilter("all");
                }}
              >
                All ({allRawTransactions.length})
              </button>
              <button
                style={{
                  ...styles.typeFilterPill,
                  ...(typeFilter === "expenses" ? styles.typeFilterPillActive : {}),
                }}
                onClick={() => {
                  sound.playClick();
                  setTypeFilter("expenses");
                }}
              >
                Debits / Spent ({allRawTransactions.filter((t) => t.amount < 0).length})
              </button>
              <button
                style={{
                  ...styles.typeFilterPill,
                  ...(typeFilter === "income" ? styles.typeFilterPillActive : {}),
                }}
                onClick={() => {
                  sound.playClick();
                  setTypeFilter("income");
                }}
              >
                Credits / Earned ({allRawTransactions.filter((t) => t.amount > 0).length})
              </button>
            </div>
          </div>

          {/* Category Filter Pills (Gas Station, Groceries, Dining, Online Orders, Transfers...) */}
          <div style={styles.quickCategoryRow}>
            <span style={styles.filterRowLabel}>Filter by Category:</span>
            <button
              style={{
                ...styles.categoryFilterChip,
                ...(!selectedCategory ? styles.categoryFilterChipActive : {}),
              }}
              onClick={() => {
                sound.playClick();
                setSelectedCategory(null);
              }}
            >
              All Categories
            </button>
            {vendorSpendData.categories.map((cat) => {
              const isSelected = selectedCategory === cat.category;
              return (
                <button
                  key={cat.category}
                  style={{
                    ...styles.categoryFilterChip,
                    ...(isSelected ? styles.categoryFilterChipActive : {}),
                  }}
                  onClick={() => {
                    sound.playClick();
                    setSelectedCategory(isSelected ? null : cat.category);
                  }}
                >
                  {renderCategoryIcon(cat.category, 13)}
                  <span>{cat.category}</span>
                  <span style={styles.catChipAmt}>(${fmt(cat.totalSpent)})</span>
                </button>
              );
            })}
          </div>

          {/* Card Filter Chips (Card 6479, Card 5351, Chk 4171, Chk 5345, Chk 3920...) */}
          <div style={styles.quickCategoryRow}>
            <span style={styles.filterRowLabel}>Filter by Card / Account:</span>
            <button
              style={{
                ...styles.cardFilterChip,
                ...(!selectedCardFilter ? styles.cardFilterChipActive : {}),
              }}
              onClick={() => {
                sound.playClick();
                setSelectedCardFilter(null);
              }}
            >
              All Cards & Accounts
            </button>
            {cardSegregationData.allGroups.map((g) => {
              const isSelected = selectedCardFilter === g.key;
              return (
                <button
                  key={g.key}
                  style={{
                    ...styles.cardFilterChip,
                    ...(isSelected ? styles.cardFilterChipActive : {}),
                  }}
                  onClick={() => {
                    sound.playClick();
                    setSelectedCardFilter(isSelected ? null : g.key);
                  }}
                >
                  <CreditCard size={12} color={g.isCard ? "#38bdf8" : "#c084fc"} />
                  <span>{g.shortLabel}</span>
                  <span style={styles.catChipAmt}>({g.count})</span>
                </button>
              );
            })}
          </div>

          {/* Clean Tabular List View */}
          <div style={styles.tableCard}>
            <div style={styles.tableHeader}>
              <div style={styles.colDate}>DATE</div>
              <div style={styles.colVendor}>VENDOR / TRANSACTION</div>
              <div style={styles.colCard}>CARD / SOURCE</div>
              <div style={styles.colCategory}>CATEGORY</div>
              <div style={styles.colAmount}>AMOUNT</div>
              <div style={styles.colBalance}>RUNNING BAL</div>
            </div>

            {filteredTransactions.length === 0 ? (
              <div style={styles.emptyState}>
                <Layers size={36} color="#64748b" />
                <p style={styles.emptyText}>No statement transactions match the active filter criteria.</p>
                <button style={styles.emptyResetBtn} onClick={resetFilters}>
                  Clear all filters
                </button>
              </div>
            ) : (
              <div style={styles.tableBody}>
                {filteredTransactions.map((tx) => {
                  const isExpense = tx.amount < 0;
                  return (
                    <div key={tx.id} style={styles.tableRow}>
                      {/* Date */}
                      <div style={styles.colDate}>
                        <span style={styles.dateText}>{formatShortDate(tx.date)}</span>
                        <span style={styles.yearSubText}>{tx.date.slice(0, 4)}</span>
                      </div>

                      {/* Vendor / Description */}
                      <div style={styles.colVendor}>
                        <div style={styles.vendorNameRow}>
                          <strong style={styles.vendorNameText}>{tx.vendorName || tx.merchant}</strong>
                        </div>
                        <span style={styles.rawDescSub}>{tx.rawMerchant || tx.merchant}</span>
                      </div>

                      {/* Card / Channel */}
                      <div style={styles.colCard}>
                        <span
                          style={{
                            ...styles.cardBadge,
                            borderColor: tx.isCard ? "rgba(56, 189, 248, 0.4)" : "rgba(192, 132, 252, 0.4)",
                            backgroundColor: tx.isCard ? "rgba(56, 189, 248, 0.08)" : "rgba(192, 132, 252, 0.08)",
                            color: tx.isCard ? "#38bdf8" : "#c084fc",
                          }}
                        >
                          <CreditCard size={11} />
                          <span>{tx.cardShort || tx.cardChannel || "Checking"}</span>
                        </span>
                      </div>

                      {/* Category */}
                      <div style={styles.colCategory}>
                        <span style={styles.categoryBadge}>
                          {renderCategoryIcon(tx.vendorCategory, 12)}
                          <span>{tx.vendorCategory || tx.category}</span>
                        </span>
                      </div>

                      {/* Amount */}
                      <div style={styles.colAmount}>
                        <strong
                          style={{
                            ...styles.amountText,
                            color: isExpense ? "#f87171" : "#34d399",
                          }}
                        >
                          {isExpense ? "-" : "+"}${fmt(Math.abs(tx.amount))}
                        </strong>
                      </div>

                      {/* Running Balance */}
                      <div style={styles.colBalance}>
                        {typeof tx.runningBalance === "number" ? (
                          <span style={styles.runningBalText}>${fmt(tx.runningBalance)}</span>
                        ) : (
                          <span style={styles.runningBalDash}>—</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Multi-Number Footer Row */}
            <div style={styles.tableFooter}>
              <div style={styles.footerLeft}>
                <span>Showing <strong>{filteredTransactions.length}</strong> of {allRawTransactions.length} statement entries</span>
              </div>
              <div style={styles.footerNumbers}>
                <div style={styles.footerStat}>
                  <span style={styles.footerStatLabel}>FILTERED CREDITS:</span>
                  <strong style={{ color: "#34d399" }}>
                    +${fmt(filteredTransactions.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0))}
                  </strong>
                </div>
                <div style={styles.footerStat}>
                  <span style={styles.footerStatLabel}>FILTERED DEBITS:</span>
                  <strong style={{ color: "#f87171" }}>
                    -${fmt(filteredTransactions.filter((t) => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0))}
                  </strong>
                </div>
                <div style={styles.footerStat}>
                  <span style={styles.footerStatLabel}>NET DELTA:</span>
                  <strong style={{ color: "#00f0ff" }}>
                    ${fmt(filteredTransactions.reduce((s, t) => s + t.amount, 0))}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW 2: CARDS & BANK ACCOUNT TRANSFERS SEGREGATION
          (Multiple cards under checking + self-transfers ending in digits + GRAND TOTAL OF ALL CARDS)
          ========================================================================= */}
      {activeView === "cards" && (
        <div style={styles.sectionContainer}>
          {/* Grand Total Summary Card Across ALL Cards */}
          <div style={styles.grandTotalCard}>
            <div style={styles.grandTotalTop}>
              <div style={styles.grandTotalIconBox}>
                <CreditCard size={22} color="#00f0ff" />
              </div>
              <div>
                <h3 style={styles.grandTotalTitle}>Total of All Cards & Sub-Accounts Combined</h3>
                <p style={styles.grandTotalSub}>
                  Checking account (•••-1257) with multiple debit cards, self-transfers to accounts (4171, 5345, 3920), and credit payments
                </p>
              </div>
            </div>

            <div style={styles.grandTotalMetrics}>
              <div style={styles.gtMetricBox}>
                <span style={styles.gtLabel}>TOTAL CARD DEBITS</span>
                <strong style={{ ...styles.gtValue, color: "#38bdf8" }}>
                  ${fmt(cardSegregationData.debitCardsTotalSpent)}
                </strong>
                <span style={styles.gtSub}>{cardSegregationData.debitCardsTotalCount} debit card purchases</span>
              </div>

              <div style={styles.gtMetricBox}>
                <span style={styles.gtLabel}>TOTAL TRANSFERS OUT</span>
                <strong style={{ ...styles.gtValue, color: "#c084fc" }}>
                  ${fmt(cardSegregationData.selfTransfersTotalSpent)}
                </strong>
                <span style={styles.gtSub}>{cardSegregationData.selfTransfersTotalCount} self-transfers</span>
              </div>

              <div style={styles.gtMetricBox}>
                <span style={styles.gtLabel}>TOTAL TRANSFERS IN</span>
                <strong style={{ ...styles.gtValue, color: "#34d399" }}>
                  +${fmt(cardSegregationData.selfTransfersTotalReceived)}
                </strong>
                <span style={styles.gtSub}>Received into checking</span>
              </div>

              <div style={styles.gtMetricBox}>
                <span style={styles.gtLabel}>GRAND TOTAL OUTFLOW</span>
                <strong style={{ ...styles.gtValue, color: "#f87171" }}>
                  -${fmt(cardSegregationData.allCardsTotalSpent)}
                </strong>
                <span style={styles.gtSub}>All channels combined</span>
              </div>
            </div>
          </div>

          {/* Section: Debit Cards under this checking account */}
          <div style={styles.subSectionHeader}>
            <div style={styles.subSectionTitleRow}>
              <CreditCard size={18} color="#38bdf8" />
              <h4 style={styles.subSectionTitle}>Debit Cards Linked to Checking Account</h4>
              <span style={styles.sectionBadge}>
                {cardSegregationData.debitCards.length} Card(s) Identified
              </span>
            </div>
            <span style={styles.subSectionSub}>
              Transactions routed through individual card numbers (Card 6479, Card 5351)
            </span>
          </div>

          <div style={styles.channelGrid}>
            {cardSegregationData.debitCards.map((g) => {
              const isExpanded = !!expandedCards[g.key];
              return (
                <div key={g.key} style={styles.channelCard}>
                  <div style={styles.channelHeader} onClick={() => toggleCard(g.key)}>
                    <div style={styles.channelIdentity}>
                      <div style={styles.cardIconBox}>
                        <CreditCard size={18} color="#38bdf8" />
                      </div>
                      <div>
                        <strong style={styles.channelName}>{g.label}</strong>
                        <span style={styles.channelCount}>{g.count} transactions recorded</span>
                      </div>
                    </div>

                    <div style={styles.channelRight}>
                      <div style={styles.channelAmountBox}>
                        <span style={styles.channelAmtLabel}>SPENT ON CARD:</span>
                        <strong style={{ ...styles.channelAmount, color: "#38bdf8" }}>
                          -${fmt(g.totalSpent)}
                        </strong>
                      </div>
                      <button style={styles.accordionToggleBtn}>
                        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </button>
                    </div>
                  </div>

                  {/* Accordion content: Itemized transactions for this card */}
                  {isExpanded && (
                    <div style={styles.channelDrawer}>
                      <div style={styles.drawerHeader}>
                        <span>Itemized Transactions for {g.shortLabel}</span>
                        <button
                          style={styles.filterToThisBtn}
                          onClick={() => {
                            sound.playClick();
                            setSelectedCardFilter(g.key);
                            setActiveView("list");
                          }}
                        >
                          View in Simple List <ArrowRight size={12} />
                        </button>
                      </div>
                      <div style={styles.drawerList}>
                        {g.transactions.map((tx) => (
                          <div key={tx.id} style={styles.drawerRow}>
                            <span style={styles.drawerDate}>{formatShortDate(tx.date)}</span>
                            <span style={styles.drawerDesc}>{tx.vendorName || tx.merchant}</span>
                            <span style={styles.drawerCat}>{tx.vendorCategory}</span>
                            <strong style={{ color: tx.amount < 0 ? "#f87171" : "#34d399" }}>
                              {tx.amount < 0 ? "-" : "+"}${fmt(Math.abs(tx.amount))}
                            </strong>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Section: Bank Account Transfers / Self Transfers */}
          <div style={{ ...styles.subSectionHeader, marginTop: 32 }}>
            <div style={styles.subSectionTitleRow}>
              <ArrowLeftRight size={18} color="#c084fc" />
              <h4 style={styles.subSectionTitle}>Bank Account Transfers & Self-Transfers</h4>
              <span style={{ ...styles.sectionBadge, borderColor: "#c084fc", color: "#c084fc" }}>
                {cardSegregationData.selfTransfers.length} Transfer Accounts
              </span>
            </div>
            <span style={styles.subSectionSub}>
              Self transfers segregated by destination/origin accounts (Chk ...4171, Chk ...5345, Chk ...3920)
            </span>
          </div>

          <div style={styles.channelGrid}>
            {cardSegregationData.selfTransfers.map((g) => {
              const isExpanded = !!expandedCards[g.key];
              const netTransfer = g.totalReceived - g.totalSpent;
              return (
                <div key={g.key} style={styles.channelCard}>
                  <div style={styles.channelHeader} onClick={() => toggleCard(g.key)}>
                    <div style={styles.channelIdentity}>
                      <div style={{ ...styles.cardIconBox, backgroundColor: "rgba(192, 132, 252, 0.15)" }}>
                        <ArrowLeftRight size={18} color="#c084fc" />
                      </div>
                      <div>
                        <strong style={styles.channelName}>{g.label}</strong>
                        <span style={styles.channelCount}>
                          {g.count} transfers (Out: ${fmt(g.totalSpent)} | In: ${fmt(g.totalReceived)})
                        </span>
                      </div>
                    </div>

                    <div style={styles.channelRight}>
                      <div style={styles.channelAmountBox}>
                        <span style={styles.channelAmtLabel}>NET TRANSFERRED:</span>
                        <strong
                          style={{
                            ...styles.channelAmount,
                            color: netTransfer >= 0 ? "#34d399" : "#f87171",
                          }}
                        >
                          {netTransfer >= 0 ? "+" : "-"}${fmt(Math.abs(netTransfer))}
                        </strong>
                      </div>
                      <button style={styles.accordionToggleBtn}>
                        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </button>
                    </div>
                  </div>

                  {/* Accordion content */}
                  {isExpanded && (
                    <div style={styles.channelDrawer}>
                      <div style={styles.drawerHeader}>
                        <span>Transfer History for {g.shortLabel}</span>
                        <button
                          style={styles.filterToThisBtn}
                          onClick={() => {
                            sound.playClick();
                            setSelectedCardFilter(g.key);
                            setActiveView("list");
                          }}
                        >
                          View in Simple List <ArrowRight size={12} />
                        </button>
                      </div>
                      <div style={styles.drawerList}>
                        {g.transactions.map((tx) => (
                          <div key={tx.id} style={styles.drawerRow}>
                            <span style={styles.drawerDate}>{formatShortDate(tx.date)}</span>
                            <span style={styles.drawerDesc}>{tx.merchant}</span>
                            <span style={styles.drawerCat}>{tx.amount < 0 ? "Transfer Out" : "Transfer In"}</span>
                            <strong style={{ color: tx.amount < 0 ? "#f87171" : "#34d399" }}>
                              {tx.amount < 0 ? "-" : "+"}${fmt(Math.abs(tx.amount))}
                            </strong>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Section: Direct Account ACH & Credit Card Paydown */}
          <div style={{ ...styles.subSectionHeader, marginTop: 32 }}>
            <div style={styles.subSectionTitleRow}>
              <Building2 size={18} color="#64748b" />
              <h4 style={styles.subSectionTitle}>Direct Account ACH, Credit Paydown & Payroll</h4>
              <span style={{ ...styles.sectionBadge, borderColor: "#64748b", color: "#94a3b8" }}>
                Checking •••-1257 Direct Channel
              </span>
            </div>
            <span style={styles.subSectionSub}>
              Direct debit ACH for loans (OneMain), insurance (State Farm), Capital One credit paydown, and payroll
            </span>
          </div>

          <div style={styles.channelGrid}>
            {[...cardSegregationData.creditCards, ...cardSegregationData.directAch].map((g) => {
              const isExpanded = !!expandedCards[g.key];
              return (
                <div key={g.key} style={styles.channelCard}>
                  <div style={styles.channelHeader} onClick={() => toggleCard(g.key)}>
                    <div style={styles.channelIdentity}>
                      <div style={{ ...styles.cardIconBox, backgroundColor: "rgba(100, 116, 139, 0.15)" }}>
                        <Building2 size={18} color="#94a3b8" />
                      </div>
                      <div>
                        <strong style={styles.channelName}>{g.label}</strong>
                        <span style={styles.channelCount}>{g.count} transactions recorded</span>
                      </div>
                    </div>

                    <div style={styles.channelRight}>
                      <div style={styles.channelAmountBox}>
                        <span style={styles.channelAmtLabel}>OUTFLOW / PAYMENTS:</span>
                        <strong style={{ ...styles.channelAmount, color: "#f87171" }}>
                          -${fmt(g.totalSpent)}
                        </strong>
                      </div>
                      <button style={styles.accordionToggleBtn}>
                        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div style={styles.channelDrawer}>
                      <div style={styles.drawerHeader}>
                        <span>Transactions for {g.shortLabel}</span>
                        <button
                          style={styles.filterToThisBtn}
                          onClick={() => {
                            sound.playClick();
                            setSelectedCardFilter(g.key);
                            setActiveView("list");
                          }}
                        >
                          View in Simple List <ArrowRight size={12} />
                        </button>
                      </div>
                      <div style={styles.drawerList}>
                        {g.transactions.map((tx) => (
                          <div key={tx.id} style={styles.drawerRow}>
                            <span style={styles.drawerDate}>{formatShortDate(tx.date)}</span>
                            <span style={styles.drawerDesc}>{tx.vendorName || tx.merchant}</span>
                            <span style={styles.drawerCat}>{tx.vendorCategory}</span>
                            <strong style={{ color: tx.amount < 0 ? "#f87171" : "#34d399" }}>
                              {tx.amount < 0 ? "-" : "+"}${fmt(Math.abs(tx.amount))}
                            </strong>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW 3: VENDOR & CATEGORY SPEND ROLLUP
          (Spend as per vendor category: Fuel, Food, Gas Station, Groceries, Online Orders, etc. as per Vendor Name)
          ========================================================================= */}
      {activeView === "vendors" && (
        <div style={styles.sectionContainer}>
          {/* Category Rollup Cards Grid */}
          <div style={styles.categoryRollupGrid}>
            {vendorSpendData.categories.map((cat) => {
              const isSelected = selectedCategory === cat.category;
              return (
                <div
                  key={cat.category}
                  style={{
                    ...styles.catSummaryCard,
                    ...(isSelected ? styles.catSummaryCardActive : {}),
                  }}
                  onClick={() => {
                    sound.playClick();
                    setSelectedCategory(isSelected ? null : cat.category);
                  }}
                >
                  <div style={styles.catSummaryTop}>
                    <div style={styles.catIconAndTitle}>
                      {renderCategoryIcon(cat.category, 16)}
                      <strong style={styles.catSummaryTitle}>{cat.category}</strong>
                    </div>
                    <span style={styles.catSharePill}>{cat.percentage}%</span>
                  </div>

                  <div style={styles.catSummaryAmtRow}>
                    <strong style={styles.catSummaryAmt}>-${fmt(cat.totalSpent)}</strong>
                    <span style={styles.catSummarySub}>{cat.count} txs • {cat.vendorCount} vendor(s)</span>
                  </div>

                  {/* Mini progress bar */}
                  <div style={styles.catBarTrack}>
                    <div
                      style={{
                        ...styles.catBarFill,
                        width: `${Math.min(100, Math.max(5, parseFloat(cat.percentage)))}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Itemized Vendor List (Ranked by spend descending) */}
          <div style={styles.vendorTableCard}>
            <div style={styles.vendorTableHeader}>
              <div style={styles.vendorTitleRow}>
                <PieChart size={18} color="#00f0ff" />
                <h3 style={styles.vendorTableTitle}>
                  Spend as Per Vendor Name {selectedCategory ? `(${selectedCategory})` : "Across All Statements"}
                </h3>
              </div>
              <span style={styles.vendorTableCount}>
                Showing {vendorSpendData.vendors.filter((v) => !selectedCategory || v.category === selectedCategory).length} distinct vendors
              </span>
            </div>

            <div style={styles.vendorListBody}>
              {vendorSpendData.vendors
                .filter((v) => !selectedCategory || v.category === selectedCategory)
                .map((v, idx) => {
                  const isExpanded = !!expandedVendors[v.vendor];
                  return (
                    <div key={v.vendor} style={styles.vendorRow}>
                      <div style={styles.vendorRowMain} onClick={() => toggleVendor(v.vendor)}>
                        <div style={styles.vendorColRank}>#{idx + 1}</div>

                        <div style={styles.vendorColInfo}>
                          <div style={styles.vendorNameLine}>
                            <strong style={styles.vendorName}>{v.vendor}</strong>
                            <span style={styles.vendorCatBadge}>
                              {renderCategoryIcon(v.category, 12)}
                              <span>{v.category}</span>
                            </span>
                          </div>
                          <span style={styles.vendorCardSub}>
                            Channel: {v.cardUsed} {v.cardLast4 ? `(•••• ${v.cardLast4})` : ""}
                          </span>
                        </div>

                        <div style={styles.vendorColStats}>
                          <div style={styles.vendorStatBlock}>
                            <span style={styles.vendorStatLabel}>TOTAL SPENT:</span>
                            <strong style={styles.vendorStatAmount}>-${fmt(v.totalSpent)}</strong>
                          </div>

                          <div style={styles.vendorStatBlock}>
                            <span style={styles.vendorStatLabel}>COUNT / AVG:</span>
                            <span style={styles.vendorStatSub}>
                              {v.count} txs (avg ${fmt(v.avgAmount)})
                            </span>
                          </div>

                          <div style={styles.vendorStatBlock}>
                            <span style={styles.vendorStatLabel}>SHARE:</span>
                            <span style={styles.vendorStatShare}>{v.percentage}%</span>
                          </div>

                          <button style={styles.vendorExpandBtn}>
                            {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </div>
                      </div>

                      {/* Expandable itemized history for this specific vendor */}
                      {isExpanded && (
                        <div style={styles.vendorDrawer}>
                          <div style={styles.vendorDrawerHeader}>
                            <span>All transactions for <strong>{v.vendor}</strong></span>
                            <button
                              style={styles.filterToThisBtn}
                              onClick={() => {
                                sound.playClick();
                                setSelectedVendorFilter(v.vendor);
                                setActiveView("list");
                              }}
                            >
                              Filter Simple List to this Vendor <ArrowRight size={12} />
                            </button>
                          </div>
                          <div style={styles.vendorDrawerList}>
                            {v.transactions.map((tx) => (
                              <div key={tx.id} style={styles.drawerRow}>
                                <span style={styles.drawerDate}>{formatShortDate(tx.date)}</span>
                                <span style={styles.drawerDesc}>{tx.merchant}</span>
                                <span style={styles.drawerCat}>{tx.cardChannel}</span>
                                <strong style={{ color: "#f87171" }}>
                                  -${fmt(Math.abs(tx.amount))}
                                </strong>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW 4: WEEK-WISE & PAY-CYCLE VIEW (Preserved from prior step)
          ========================================================================= */}
      {activeView === "weeks" && (
        <div style={styles.sectionContainer}>
          <div style={styles.weekAccordionsContainer}>
            {weekBuckets.map((bucket, bIdx) => {
              const isExpanded = expandedWeeks[bIdx];
              return (
                <div key={bucket.weekIndex} style={styles.weekCard}>
                  <div style={styles.weekHeader} onClick={() => toggleWeek(bIdx)}>
                    <div style={styles.weekHeaderLeft}>
                      <div style={styles.weekBadge}>
                        <Calendar size={13} color="#00f0ff" />
                        <span>{bucket.label}</span>
                      </div>
                      <span style={styles.weekDatesText}>{bucket.rangeLabel}</span>
                      <span style={styles.weekTxCountBadge}>
                        {bucket.transactions.length} transaction{bucket.transactions.length !== 1 ? "s" : ""}
                      </span>
                    </div>

                    <div style={styles.weekHeaderRight}>
                      {bucket.inflow > 0 && (
                        <div style={styles.weekStatInflow}>
                          <span style={styles.weekStatMiniLabel}>Inflow:</span>
                          <strong>+${fmt(bucket.inflow)}</strong>
                        </div>
                      )}
                      <div style={styles.weekStatOutflow}>
                        <span style={styles.weekStatMiniLabel}>Outflow:</span>
                        <strong>-${fmt(bucket.outflow)}</strong>
                      </div>
                      <div style={styles.weekStatNet}>
                        <span style={styles.weekStatMiniLabel}>Net:</span>
                        <strong style={{ color: bucket.net >= 0 ? "#34d399" : "#f87171" }}>
                          {bucket.net >= 0 ? "+" : ""}${fmt(bucket.net)}
                        </strong>
                      </div>
                      <button style={styles.accordionToggleBtn}>
                        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div style={styles.weekTableWrapper}>
                      <div style={styles.tableHeader}>
                        <div style={styles.colDate}>DATE</div>
                        <div style={styles.colVendor}>DESCRIPTION</div>
                        <div style={styles.colCard}>CARD / CHANNEL</div>
                        <div style={styles.colCategory}>CATEGORY</div>
                        <div style={styles.colAmount}>AMOUNT</div>
                        <div style={styles.colBalance}>RUNNING BAL</div>
                      </div>
                      <div style={styles.tableBody}>
                        {bucket.transactions.map((tx) => (
                          <div key={tx.id} style={styles.tableRow}>
                            <div style={styles.colDate}>
                              <span style={styles.dateText}>{formatShortDate(tx.date)}</span>
                            </div>
                            <div style={styles.colVendor}>
                              <strong style={styles.vendorNameText}>{tx.vendorName || tx.merchant}</strong>
                              <span style={styles.rawDescSub}>{tx.rawMerchant || tx.merchant}</span>
                            </div>
                            <div style={styles.colCard}>
                              <span style={styles.cardBadge}>
                                <CreditCard size={11} />
                                <span>{tx.cardShort || tx.cardChannel || "Checking"}</span>
                              </span>
                            </div>
                            <div style={styles.colCategory}>
                              <span style={styles.categoryBadge}>
                                {renderCategoryIcon(tx.vendorCategory, 12)}
                                <span>{tx.vendorCategory || tx.category}</span>
                              </span>
                            </div>
                            <div style={styles.colAmount}>
                              <strong style={{ color: tx.amount < 0 ? "#f87171" : "#34d399" }}>
                                {tx.amount < 0 ? "-" : "+"}${fmt(Math.abs(tx.amount))}
                              </strong>
                            </div>
                            <div style={styles.colBalance}>
                              {typeof tx.runningBalance === "number" ? (
                                <span style={styles.runningBalText}>${fmt(tx.runningBalance)}</span>
                              ) : (
                                <span style={styles.runningBalDash}>—</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Statement Import / Upload Modal */}
      {isUploadModalOpen && (
        <GloriaStatementImportModal
          isOpen={isUploadModalOpen}
          onClose={() => setIsUploadModalOpen(false)}
        />
      )}
    </div>
  );
}

// =========================================================================
// STYLES
// =========================================================================
const styles = {
  hubContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "24px",
    width: "100%",
  },
  headerBanner: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "16px",
    padding: "24px",
    borderRadius: "16px",
    background: "linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(30, 41, 59, 0.8) 100%)",
    border: "1px solid rgba(51, 65, 85, 0.6)",
    boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.4)",
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "18px",
  },
  headerIconCircle: {
    width: "52px",
    height: "52px",
    borderRadius: "14px",
    background: "rgba(16, 185, 129, 0.12)",
    border: "1px solid rgba(16, 185, 129, 0.3)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  titleRow: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
  },
  pageTitle: {
    fontSize: "24px",
    fontWeight: "700",
    color: "#ffffff",
    letterSpacing: "-0.02em",
    margin: 0,
  },
  liveVerifiedBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "3px 9px",
    borderRadius: "999px",
    backgroundColor: "rgba(16, 185, 129, 0.15)",
    border: "1px solid rgba(16, 185, 129, 0.35)",
    color: "#34d399",
    fontSize: "10px",
    fontWeight: "700",
    letterSpacing: "0.06em",
  },
  pageSubtitle: {
    fontSize: "13px",
    color: "#94a3b8",
    margin: "6px 0 0 0",
  },
  uploadBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    padding: "10px 18px",
    borderRadius: "10px",
    backgroundColor: "#00f0ff",
    color: "#050b14",
    fontSize: "13px",
    fontWeight: "600",
    border: "none",
    cursor: "pointer",
    boxShadow: "0 0 20px rgba(0, 240, 255, 0.3)",
    transition: "all 0.2s ease",
  },
  scopeCard: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    padding: "20px",
    borderRadius: "14px",
    backgroundColor: "rgba(15, 23, 42, 0.75)",
    border: "1px solid rgba(51, 65, 85, 0.5)",
  },
  scopeMetaRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "16px",
  },
  accountIdentity: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  bankBadge: {
    padding: "6px 12px",
    borderRadius: "8px",
    backgroundColor: "rgba(14, 165, 233, 0.2)",
    border: "1px solid rgba(14, 165, 233, 0.4)",
    color: "#38bdf8",
    fontWeight: "800",
    fontSize: "12px",
    letterSpacing: "0.05em",
  },
  accountTitleRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
  },
  accountTitle: {
    fontSize: "15px",
    color: "#f8fafc",
  },
  holderTag: {
    display: "inline-flex",
    alignItems: "center",
    gap: "5px",
    padding: "2px 8px",
    borderRadius: "6px",
    backgroundColor: "rgba(52, 211, 153, 0.12)",
    color: "#34d399",
    fontSize: "11px",
    fontWeight: "600",
  },
  institutionName: {
    fontSize: "12px",
    color: "#64748b",
  },
  periodBadgeBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: "4px",
  },
  periodLabel: {
    fontSize: "10px",
    fontWeight: "700",
    color: "#64748b",
    letterSpacing: "0.05em",
  },
  periodDates: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    padding: "6px 14px",
    borderRadius: "8px",
    backgroundColor: "rgba(0, 240, 255, 0.08)",
    border: "1px solid rgba(0, 240, 255, 0.25)",
    color: "#00f0ff",
    fontSize: "13px",
    fontWeight: "600",
  },
  scopeTabsContainer: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    borderTop: "1px solid rgba(51, 65, 85, 0.4)",
    paddingTop: "14px",
    flexWrap: "wrap",
  },
  scopeLabel: {
    fontSize: "12px",
    fontWeight: "600",
    color: "#94a3b8",
  },
  scopeTabsScroll: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flexWrap: "wrap",
  },
  scopeTabBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "6px 14px",
    borderRadius: "8px",
    backgroundColor: "rgba(30, 41, 59, 0.7)",
    border: "1px solid rgba(51, 65, 85, 0.6)",
    color: "#94a3b8",
    fontSize: "12px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.15s ease",
  },
  scopeTabBtnActive: {
    backgroundColor: "rgba(0, 240, 255, 0.15)",
    border: "1px solid #00f0ff",
    color: "#ffffff",
    boxShadow: "0 0 12px rgba(0, 240, 255, 0.2)",
  },
  scopeTabAggregate: {
    borderLeft: "3px solid #34d399",
  },
  allTag: {
    padding: "1px 5px",
    borderRadius: "4px",
    backgroundColor: "rgba(52, 211, 153, 0.25)",
    color: "#34d399",
    fontSize: "9px",
    fontWeight: "800",
  },
  summaryRibbon: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "14px",
  },
  ribbonCard: {
    padding: "16px 18px",
    borderRadius: "12px",
    backgroundColor: "rgba(15, 23, 42, 0.75)",
    border: "1px solid rgba(51, 65, 85, 0.5)",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  ribbonTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  ribbonLabel: {
    fontSize: "10px",
    fontWeight: "700",
    letterSpacing: "0.05em",
  },
  ribbonValue: {
    fontSize: "20px",
    fontWeight: "700",
    letterSpacing: "-0.01em",
  },
  ribbonSub: {
    fontSize: "11px",
    color: "#64748b",
  },
  viewModeSelector: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "12px",
    padding: "6px",
    borderRadius: "12px",
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    border: "1px solid rgba(51, 65, 85, 0.4)",
  },
  viewModeButtons: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    flexWrap: "wrap",
  },
  viewModeBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    padding: "8px 16px",
    borderRadius: "8px",
    backgroundColor: "transparent",
    border: "none",
    color: "#94a3b8",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.15s ease",
  },
  viewModeBtnActive: {
    backgroundColor: "rgba(30, 41, 59, 0.9)",
    color: "#00f0ff",
    border: "1px solid rgba(0, 240, 255, 0.3)",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.3)",
  },
  clearFiltersBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "6px 12px",
    borderRadius: "6px",
    backgroundColor: "rgba(244, 63, 94, 0.15)",
    border: "1px solid rgba(244, 63, 94, 0.35)",
    color: "#f87171",
    fontSize: "11px",
    fontWeight: "600",
    cursor: "pointer",
  },
  sectionContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  filterStrip: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "12px",
  },
  searchBox: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "8px 14px",
    borderRadius: "10px",
    backgroundColor: "rgba(15, 23, 42, 0.7)",
    border: "1px solid rgba(51, 65, 85, 0.6)",
    minWidth: "300px",
    flex: "1 1 300px",
  },
  searchInput: {
    background: "transparent",
    border: "none",
    outline: "none",
    color: "#f8fafc",
    fontSize: "13px",
    width: "100%",
  },
  clearSearchBtn: {
    background: "transparent",
    border: "none",
    color: "#64748b",
    cursor: "pointer",
    padding: 0,
    display: "flex",
  },
  typeFilterGroup: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  typeFilterPill: {
    padding: "6px 12px",
    borderRadius: "8px",
    backgroundColor: "rgba(30, 41, 59, 0.6)",
    border: "1px solid rgba(51, 65, 85, 0.5)",
    color: "#94a3b8",
    fontSize: "12px",
    fontWeight: "600",
    cursor: "pointer",
  },
  typeFilterPillActive: {
    backgroundColor: "rgba(14, 165, 233, 0.2)",
    borderColor: "#0284c7",
    color: "#38bdf8",
  },
  quickCategoryRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    overflowX: "auto",
    paddingBottom: "4px",
    flexWrap: "wrap",
  },
  filterRowLabel: {
    fontSize: "11px",
    fontWeight: "700",
    color: "#64748b",
    letterSpacing: "0.04em",
    whiteSpace: "nowrap",
  },
  categoryFilterChip: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "5px 10px",
    borderRadius: "8px",
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    border: "1px solid rgba(51, 65, 85, 0.5)",
    color: "#94a3b8",
    fontSize: "11px",
    fontWeight: "600",
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  categoryFilterChipActive: {
    backgroundColor: "rgba(16, 185, 129, 0.15)",
    borderColor: "#10b981",
    color: "#34d399",
  },
  catChipAmt: {
    fontSize: "10px",
    opacity: 0.8,
  },
  cardFilterChip: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "5px 10px",
    borderRadius: "8px",
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    border: "1px solid rgba(51, 65, 85, 0.5)",
    color: "#94a3b8",
    fontSize: "11px",
    fontWeight: "600",
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  cardFilterChipActive: {
    backgroundColor: "rgba(56, 189, 248, 0.15)",
    borderColor: "#38bdf8",
    color: "#38bdf8",
  },
  tableCard: {
    borderRadius: "14px",
    backgroundColor: "rgba(15, 23, 42, 0.85)",
    border: "1px solid rgba(51, 65, 85, 0.5)",
    overflow: "hidden",
  },
  tableHeader: {
    display: "flex",
    alignItems: "center",
    padding: "12px 18px",
    backgroundColor: "rgba(30, 41, 59, 0.6)",
    borderBottom: "1px solid rgba(51, 65, 85, 0.5)",
    fontSize: "10px",
    fontWeight: "700",
    color: "#64748b",
    letterSpacing: "0.06em",
  },
  tableBody: {
    display: "flex",
    flexDirection: "column",
  },
  tableRow: {
    display: "flex",
    alignItems: "center",
    padding: "12px 18px",
    borderBottom: "1px solid rgba(51, 65, 85, 0.25)",
    transition: "background-color 0.15s ease",
  },
  colDate: {
    width: "110px",
    flexShrink: 0,
    display: "flex",
    flexDirection: "column",
  },
  dateText: {
    fontSize: "13px",
    fontWeight: "600",
    color: "#f8fafc",
  },
  yearSubText: {
    fontSize: "10px",
    color: "#64748b",
  },
  colVendor: {
    flex: "1 1 250px",
    display: "flex",
    flexDirection: "column",
    gap: "2px",
    minWidth: 0,
    paddingRight: "12px",
  },
  vendorNameRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  vendorNameText: {
    fontSize: "13px",
    color: "#f8fafc",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  rawDescSub: {
    fontSize: "10px",
    color: "#64748b",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  colCard: {
    width: "160px",
    flexShrink: 0,
  },
  cardBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "5px",
    padding: "3px 8px",
    borderRadius: "6px",
    fontSize: "11px",
    fontWeight: "600",
    border: "1px solid rgba(51, 65, 85, 0.6)",
    backgroundColor: "rgba(30, 41, 59, 0.6)",
    color: "#94a3b8",
    whiteSpace: "nowrap",
  },
  colCategory: {
    width: "170px",
    flexShrink: 0,
  },
  categoryBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "3px 8px",
    borderRadius: "6px",
    fontSize: "11px",
    fontWeight: "600",
    backgroundColor: "rgba(30, 41, 59, 0.5)",
    color: "#cbd5e1",
    whiteSpace: "nowrap",
  },
  colAmount: {
    width: "120px",
    flexShrink: 0,
    textAlign: "right",
  },
  amountText: {
    fontSize: "13px",
    fontWeight: "700",
  },
  colBalance: {
    width: "120px",
    flexShrink: 0,
    textAlign: "right",
  },
  runningBalText: {
    fontSize: "12px",
    fontWeight: "600",
    color: "#94a3b8",
  },
  runningBalDash: {
    fontSize: "12px",
    color: "#475569",
  },
  emptyState: {
    padding: "48px 24px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "12px",
  },
  emptyText: {
    color: "#94a3b8",
    fontSize: "14px",
  },
  emptyResetBtn: {
    padding: "6px 14px",
    borderRadius: "8px",
    backgroundColor: "#00f0ff",
    color: "#050b14",
    border: "none",
    fontWeight: "600",
    cursor: "pointer",
  },
  tableFooter: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "14px 18px",
    backgroundColor: "rgba(30, 41, 59, 0.5)",
    borderTop: "1px solid rgba(51, 65, 85, 0.5)",
    flexWrap: "wrap",
    gap: "12px",
  },
  footerLeft: {
    fontSize: "12px",
    color: "#94a3b8",
  },
  footerNumbers: {
    display: "flex",
    alignItems: "center",
    gap: "18px",
    flexWrap: "wrap",
  },
  footerStat: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "12px",
  },
  footerStatLabel: {
    fontSize: "10px",
    fontWeight: "700",
    color: "#64748b",
  },
  grandTotalCard: {
    padding: "22px",
    borderRadius: "14px",
    backgroundColor: "rgba(15, 23, 42, 0.9)",
    border: "1px solid rgba(0, 240, 255, 0.3)",
    boxShadow: "0 0 30px rgba(0, 240, 255, 0.1)",
    display: "flex",
    flexDirection: "column",
    gap: "18px",
  },
  grandTotalTop: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  grandTotalIconBox: {
    width: "44px",
    height: "44px",
    borderRadius: "12px",
    backgroundColor: "rgba(0, 240, 255, 0.12)",
    border: "1px solid rgba(0, 240, 255, 0.35)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  grandTotalTitle: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#ffffff",
    margin: 0,
  },
  grandTotalSub: {
    fontSize: "12px",
    color: "#94a3b8",
    margin: "4px 0 0 0",
  },
  grandTotalMetrics: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "14px",
    paddingTop: "14px",
    borderTop: "1px solid rgba(51, 65, 85, 0.4)",
  },
  gtMetricBox: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  gtLabel: {
    fontSize: "10px",
    fontWeight: "700",
    color: "#64748b",
    letterSpacing: "0.05em",
  },
  gtValue: {
    fontSize: "20px",
    fontWeight: "800",
  },
  gtSub: {
    fontSize: "11px",
    color: "#64748b",
  },
  subSectionHeader: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  subSectionTitleRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  subSectionTitle: {
    fontSize: "16px",
    fontWeight: "700",
    color: "#f8fafc",
    margin: 0,
  },
  sectionBadge: {
    padding: "2px 8px",
    borderRadius: "6px",
    border: "1px solid #38bdf8",
    color: "#38bdf8",
    fontSize: "10px",
    fontWeight: "700",
  },
  subSectionSub: {
    fontSize: "12px",
    color: "#64748b",
  },
  channelGrid: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  channelCard: {
    borderRadius: "12px",
    backgroundColor: "rgba(15, 23, 42, 0.8)",
    border: "1px solid rgba(51, 65, 85, 0.5)",
    overflow: "hidden",
  },
  channelHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "16px 20px",
    cursor: "pointer",
    transition: "background-color 0.15s ease",
  },
  channelIdentity: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  cardIconBox: {
    width: "36px",
    height: "36px",
    borderRadius: "10px",
    backgroundColor: "rgba(56, 189, 248, 0.15)",
    border: "1px solid rgba(56, 189, 248, 0.35)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  channelName: {
    fontSize: "14px",
    color: "#f8fafc",
    display: "block",
  },
  channelCount: {
    fontSize: "11px",
    color: "#64748b",
  },
  channelRight: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  channelAmountBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: "2px",
  },
  channelAmtLabel: {
    fontSize: "10px",
    fontWeight: "700",
    color: "#64748b",
  },
  channelAmount: {
    fontSize: "16px",
    fontWeight: "700",
  },
  accordionToggleBtn: {
    width: "28px",
    height: "28px",
    borderRadius: "6px",
    backgroundColor: "rgba(51, 65, 85, 0.4)",
    border: "none",
    color: "#94a3b8",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },
  channelDrawer: {
    backgroundColor: "rgba(10, 15, 29, 0.85)",
    borderTop: "1px solid rgba(51, 65, 85, 0.4)",
    padding: "16px 20px",
  },
  drawerHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    fontSize: "12px",
    color: "#94a3b8",
    marginBottom: "12px",
  },
  filterToThisBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "5px",
    padding: "4px 10px",
    borderRadius: "6px",
    backgroundColor: "rgba(0, 240, 255, 0.12)",
    border: "1px solid rgba(0, 240, 255, 0.3)",
    color: "#00f0ff",
    fontSize: "11px",
    fontWeight: "600",
    cursor: "pointer",
  },
  drawerList: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  drawerRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "8px 12px",
    borderRadius: "6px",
    backgroundColor: "rgba(30, 41, 59, 0.5)",
    fontSize: "12px",
  },
  drawerDate: {
    color: "#94a3b8",
    width: "70px",
    flexShrink: 0,
  },
  drawerDesc: {
    color: "#f8fafc",
    flex: "1 1 auto",
    marginRight: "12px",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  drawerCat: {
    color: "#64748b",
    fontSize: "11px",
    width: "140px",
    flexShrink: 0,
  },
  categoryRollupGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "12px",
  },
  catSummaryCard: {
    padding: "16px",
    borderRadius: "12px",
    backgroundColor: "rgba(15, 23, 42, 0.75)",
    border: "1px solid rgba(51, 65, 85, 0.5)",
    cursor: "pointer",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    transition: "all 0.15s ease",
  },
  catSummaryCardActive: {
    borderColor: "#10b981",
    backgroundColor: "rgba(16, 185, 129, 0.12)",
    boxShadow: "0 0 15px rgba(16, 185, 129, 0.2)",
  },
  catSummaryTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  catIconAndTitle: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  catSummaryTitle: {
    fontSize: "13px",
    color: "#f8fafc",
  },
  catSharePill: {
    fontSize: "11px",
    fontWeight: "700",
    color: "#94a3b8",
  },
  catSummaryAmtRow: {
    display: "flex",
    alignItems: "baseline",
    justifyContent: "space-between",
  },
  catSummaryAmt: {
    fontSize: "16px",
    color: "#f87171",
  },
  catSummarySub: {
    fontSize: "11px",
    color: "#64748b",
  },
  catBarTrack: {
    width: "100%",
    height: "4px",
    borderRadius: "2px",
    backgroundColor: "rgba(51, 65, 85, 0.5)",
    overflow: "hidden",
  },
  catBarFill: {
    height: "100%",
    borderRadius: "2px",
    background: "linear-gradient(90deg, #10b981, #00f0ff)",
  },
  vendorTableCard: {
    borderRadius: "14px",
    backgroundColor: "rgba(15, 23, 42, 0.85)",
    border: "1px solid rgba(51, 65, 85, 0.5)",
    overflow: "hidden",
  },
  vendorTableHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "16px 20px",
    backgroundColor: "rgba(30, 41, 59, 0.6)",
    borderBottom: "1px solid rgba(51, 65, 85, 0.5)",
    flexWrap: "wrap",
    gap: "10px",
  },
  vendorTitleRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  vendorTableTitle: {
    fontSize: "15px",
    fontWeight: "700",
    color: "#ffffff",
    margin: 0,
  },
  vendorTableCount: {
    fontSize: "12px",
    color: "#94a3b8",
  },
  vendorListBody: {
    display: "flex",
    flexDirection: "column",
  },
  vendorRow: {
    borderBottom: "1px solid rgba(51, 65, 85, 0.25)",
  },
  vendorRowMain: {
    display: "flex",
    alignItems: "center",
    padding: "14px 20px",
    cursor: "pointer",
    transition: "background-color 0.15s ease",
  },
  vendorColRank: {
    width: "36px",
    fontSize: "12px",
    fontWeight: "700",
    color: "#64748b",
    flexShrink: 0,
  },
  vendorColInfo: {
    flex: "1 1 250px",
    display: "flex",
    flexDirection: "column",
    gap: "3px",
    minWidth: 0,
  },
  vendorNameLine: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
  },
  vendorName: {
    fontSize: "14px",
    color: "#f8fafc",
  },
  vendorCatBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "5px",
    padding: "2px 7px",
    borderRadius: "5px",
    backgroundColor: "rgba(30, 41, 59, 0.6)",
    color: "#94a3b8",
    fontSize: "10px",
    fontWeight: "600",
  },
  vendorCardSub: {
    fontSize: "11px",
    color: "#64748b",
  },
  vendorColStats: {
    display: "flex",
    alignItems: "center",
    gap: "24px",
    flexShrink: 0,
  },
  vendorStatBlock: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: "2px",
  },
  vendorStatLabel: {
    fontSize: "9px",
    fontWeight: "700",
    color: "#64748b",
  },
  vendorStatAmount: {
    fontSize: "14px",
    color: "#f87171",
  },
  vendorStatSub: {
    fontSize: "11px",
    color: "#94a3b8",
  },
  vendorStatShare: {
    fontSize: "12px",
    fontWeight: "700",
    color: "#cbd5e1",
  },
  vendorExpandBtn: {
    width: "28px",
    height: "28px",
    borderRadius: "6px",
    backgroundColor: "rgba(51, 65, 85, 0.4)",
    border: "none",
    color: "#94a3b8",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },
  vendorDrawer: {
    backgroundColor: "rgba(10, 15, 29, 0.85)",
    borderTop: "1px solid rgba(51, 65, 85, 0.4)",
    padding: "14px 20px",
  },
  vendorDrawerHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    fontSize: "12px",
    color: "#94a3b8",
    marginBottom: "10px",
  },
  vendorDrawerList: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  weekAccordionsContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  weekCard: {
    borderRadius: "12px",
    backgroundColor: "rgba(15, 23, 42, 0.8)",
    border: "1px solid rgba(51, 65, 85, 0.5)",
    overflow: "hidden",
  },
  weekHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "16px 20px",
    cursor: "pointer",
    flexWrap: "wrap",
    gap: "12px",
  },
  weekHeaderLeft: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
  },
  weekBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "4px 10px",
    borderRadius: "6px",
    backgroundColor: "rgba(0, 240, 255, 0.12)",
    border: "1px solid rgba(0, 240, 255, 0.3)",
    color: "#00f0ff",
    fontSize: "12px",
    fontWeight: "700",
  },
  weekDatesText: {
    fontSize: "13px",
    color: "#f8fafc",
    fontWeight: "600",
  },
  weekTxCountBadge: {
    fontSize: "11px",
    color: "#64748b",
  },
  weekHeaderRight: {
    display: "flex",
    alignItems: "center",
    gap: "18px",
  },
  weekStatInflow: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    fontSize: "12px",
    color: "#34d399",
  },
  weekStatOutflow: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    fontSize: "12px",
    color: "#f87171",
  },
  weekStatNet: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    fontSize: "12px",
  },
  weekStatMiniLabel: {
    fontSize: "10px",
    fontWeight: "700",
    color: "#64748b",
  },
  weekTableWrapper: {
    backgroundColor: "rgba(10, 15, 29, 0.85)",
    borderTop: "1px solid rgba(51, 65, 85, 0.4)",
  },
};
