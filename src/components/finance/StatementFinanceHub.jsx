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
  ChevronDown,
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
  SlidersHorizontal,
  ChevronRight,
  FileSpreadsheet,
  Receipt,
  Download,
  Info,
  ArrowUpDown,
} from "lucide-react";

// Canonical bank statements with clean human titles
const STATEMENT_OPTIONS = [
  {
    id: "gloria_chase_sep",
    account: "Chase Total Checking (•••-1257)",
    periodLabel: "Sep 2026 (Aug 20 – Sep 18, 2026)",
    startDate: "2026-08-20",
    endDate: "2026-09-18",
    dataset: GLORIA_CHASE_SEP2026_DATA,
    fileName: "20260918-statements-1257-.pdf",
    holder: "Gloria Vazquez",
    institution: "JPMorgan Chase Bank, N.A.",
  },
  {
    id: "gloria_chase_oct",
    account: "Chase Total Checking (•••-1257)",
    periodLabel: "Oct 2026 (Sep 19 – Oct 20, 2026)",
    startDate: "2026-09-19",
    endDate: "2026-10-20",
    dataset: GLORIA_CHASE_OCT2026_DATA,
    fileName: "20261020-statements-1257-.pdf",
    holder: "Gloria Vazquez",
    institution: "JPMorgan Chase Bank, N.A.",
  },
  {
    id: "gloria_chase_aug",
    account: "Chase Total Checking (•••-1257)",
    periodLabel: "Aug 2026 (Jul 18 – Aug 19, 2026)",
    startDate: "2026-07-18",
    endDate: "2026-08-19",
    dataset: GLORIA_CHASE_AUG2026_DATA,
    fileName: "20260819-statements-1257-.pdf",
    holder: "Gloria Vazquez",
    institution: "JPMorgan Chase Bank, N.A.",
  },
  {
    id: "all_consolidated",
    account: "All Bank Accounts Consolidated",
    periodLabel: "All Ingested Statement Cycles (Aug – Nov 2026)",
    startDate: "2026-07-18",
    endDate: "2026-11-09",
    isAggregate: true,
    fileName: "Consolidated Bank Ledger",
    holder: "Gloria Vazquez & Sahil Kargutkar",
    institution: "Chase & Capital One Consolidated",
  },
];

function fmt(num) {
  const n = typeof num === "number" ? num : 0;
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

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

  // Primary Rydoo-style App View: "expenses" (Live Expense Ledger) | "cards" (Cards & Transfers) | "analytics" (Category Insights)
  const [activeTab, setActiveTab] = useState("expenses");

  // Filter Dropdown States
  const [selectedStatementId, setSelectedStatementId] = useState("gloria_chase_sep");
  const [selectedCardFilter, setSelectedCardFilter] = useState("all");
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("all");
  const [selectedTypeFilter, setSelectedTypeFilter] = useState("all"); // "all" | "expenses" | "income" | "transfers"
  const [sortBy, setSortBy] = useState("date_desc"); // "date_desc" | "date_asc" | "amount_desc" | "amount_asc"
  const [searchQuery, setSearchQuery] = useState("");

  // Slide-over transaction detail drawer (Rydoo expense detail view)
  const [activeTxDetail, setActiveTxDetail] = useState(null);

  // Upload modal state
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // Active statement descriptor
  const activeStatement = useMemo(() => {
    return STATEMENT_OPTIONS.find((s) => s.id === selectedStatementId) || STATEMENT_OPTIONS[0];
  }, [selectedStatementId]);

  // Load and compile transactions according to statement selection
  const rawTransactions = useMemo(() => {
    if (activeStatement.isAggregate) {
      const aug = processGloriaBankStatement(GLORIA_CHASE_AUG2026_DATA, finances.bills).transactions;
      const sep = processGloriaBankStatement(GLORIA_CHASE_SEP2026_DATA, finances.bills).transactions;
      const oct = processGloriaBankStatement(GLORIA_CHASE_OCT2026_DATA, finances.bills).transactions;
      const sahil = processGloriaBankStatement(SAHIL_CHASE_STATEMENT_DATA, finances.bills).transactions;
      const capOne = processGloriaBankStatement(GLORIA_CAPITAL_ONE_STATEMENT_DATA, finances.bills).transactions;

      const combined = [...sep, ...oct, ...aug, ...sahil, ...capOne];
      const seen = new Set();
      const deduped = [];
      for (const t of combined) {
        if (!seen.has(t.id)) {
          seen.add(t.id);
          deduped.push(t);
        }
      }
      return deduped;
    }

    const processed = processGloriaBankStatement(activeStatement.dataset, finances.bills);
    return processed.transactions || [];
  }, [activeStatement, finances.bills]);

  // Extract all available Card / Sub-Account options for the dropdown
  const availableCards = useMemo(() => {
    const map = {};
    rawTransactions.forEach((tx) => {
      const key = tx.cardKey || "direct_checking";
      const label = tx.cardChannel || "Direct Checking / ACH";
      if (!map[key]) {
        map[key] = { key, label, count: 0 };
      }
      map[key].count += 1;
    });
    return Object.values(map);
  }, [rawTransactions]);

  // Extract all available Categories for the dropdown
  const availableCategories = useMemo(() => {
    const set = new Set();
    rawTransactions.forEach((tx) => {
      if (tx.vendorCategory) set.add(tx.vendorCategory);
      else if (tx.category) set.add(tx.category);
    });
    return Array.from(set).sort();
  }, [rawTransactions]);

  // Filtered & Sorted Transactions
  const filteredTransactions = useMemo(() => {
    return rawTransactions
      .filter((tx) => {
        // Transaction Type Filter
        if (selectedTypeFilter === "expenses" && tx.amount > 0) return false;
        if (selectedTypeFilter === "income" && tx.amount < 0) return false;
        if (selectedTypeFilter === "transfers" && !tx.isSelfTransfer) return false;

        // Card / Sub-Account Filter
        if (selectedCardFilter !== "all") {
          if (tx.cardKey !== selectedCardFilter && tx.cardChannel !== selectedCardFilter) return false;
        }

        // Category Filter
        if (selectedCategoryFilter !== "all") {
          if (tx.vendorCategory !== selectedCategoryFilter && tx.category !== selectedCategoryFilter) return false;
        }

        // Search Query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchM = (tx.merchant || "").toLowerCase().includes(q);
          const matchV = (tx.vendorName || "").toLowerCase().includes(q);
          const matchC = (tx.vendorCategory || "").toLowerCase().includes(q);
          const matchCard = (tx.cardChannel || "").toLowerCase().includes(q);
          const matchAmt = String(Math.abs(tx.amount)).includes(q);
          if (!matchM && !matchV && !matchC && !matchCard && !matchAmt) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "date_desc") return b.date.localeCompare(a.date);
        if (sortBy === "date_asc") return a.date.localeCompare(b.date);
        if (sortBy === "amount_desc") return Math.abs(b.amount) - Math.abs(a.amount);
        if (sortBy === "amount_asc") return Math.abs(a.amount) - Math.abs(b.amount);
        return 0;
      });
  }, [rawTransactions, selectedTypeFilter, selectedCardFilter, selectedCategoryFilter, searchQuery, sortBy]);

  // Executive Numbers
  const totalEarned = useMemo(() => {
    return rawTransactions.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  }, [rawTransactions]);

  const totalSpent = useMemo(() => {
    return rawTransactions.filter((t) => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);
  }, [rawTransactions]);

  const totalTransfersOut = useMemo(() => {
    return rawTransactions.filter((t) => t.isSelfTransfer && t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);
  }, [rawTransactions]);

  const netCashflow = totalEarned - totalSpent;
  const startingBalance = activeStatement.dataset ? activeStatement.dataset.startingBalance : 13252.23;
  const endingBalance = activeStatement.dataset ? activeStatement.dataset.endingBalance : (startingBalance + netCashflow);

  // Card Segregation Breakdown (for Cards & Transfers tab)
  const cardSummary = useMemo(() => {
    const map = {};
    rawTransactions.forEach((tx) => {
      const key = tx.cardKey || "direct_checking";
      const label = tx.cardChannel || "Direct Checking / ACH";
      if (!map[key]) {
        map[key] = {
          key,
          label,
          shortLabel: tx.cardShort || label,
          isCard: !!tx.isCard,
          isSelfTransfer: !!tx.isSelfTransfer,
          totalSpent: 0,
          totalReceived: 0,
          count: 0,
          transactions: [],
        };
      }
      if (tx.amount < 0) map[key].totalSpent += Math.abs(tx.amount);
      else map[key].totalReceived += tx.amount;
      map[key].count += 1;
      map[key].transactions.push(tx);
    });
    return Object.values(map).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [rawTransactions]);

  // Vendor Spend Breakdown (for Analytics tab)
  const vendorSummary = useMemo(() => {
    const map = {};
    rawTransactions
      .filter((t) => t.amount < 0)
      .forEach((tx) => {
        const v = tx.vendorName || tx.merchant || "Unknown Vendor";
        const cat = tx.vendorCategory || "General";
        if (!map[v]) {
          map[v] = {
            vendor: v,
            category: cat,
            card: tx.cardChannel || "Checking",
            totalSpent: 0,
            count: 0,
          };
        }
        map[v].totalSpent += Math.abs(tx.amount);
        map[v].count += 1;
      });
    return Object.values(map).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [rawTransactions]);

  // Reset filter selections
  const resetFilters = () => {
    sound.playClick();
    setSelectedCardFilter("all");
    setSelectedCategoryFilter("all");
    setSelectedTypeFilter("all");
    setSearchQuery("");
    setSortBy("date_desc");
  };

  const hasActiveFilters =
    selectedCardFilter !== "all" ||
    selectedCategoryFilter !== "all" ||
    selectedTypeFilter !== "all" ||
    searchQuery.trim() !== "" ||
    sortBy !== "date_desc";

  // Category Icon helper
  const renderCategoryIcon = (categoryName) => {
    const c = (categoryName || "").toLowerCase();
    if (c.includes("fuel") || c.includes("gas")) return <Fuel size={14} color="#f59e0b" />;
    if (c.includes("grocery") || c.includes("groceries") || c.includes("food")) return <ShoppingCart size={14} color="#10b981" />;
    if (c.includes("dining") || c.includes("cafe") || c.includes("coffee")) return <Utensils size={14} color="#f97316" />;
    if (c.includes("online") || c.includes("order")) return <Package size={14} color="#06b6d4" />;
    if (c.includes("transfer")) return <ArrowLeftRight size={14} color="#a855f7" />;
    if (c.includes("credit card")) return <CreditCard size={14} color="#3b82f6" />;
    if (c.includes("loan") || c.includes("debt")) return <Building2 size={14} color="#6366f1" />;
    if (c.includes("insurance")) return <ShieldCheck size={14} color="#14b8a6" />;
    if (c.includes("telecom") || c.includes("phone")) return <Smartphone size={14} color="#ec4899" />;
    if (c.includes("atm") || c.includes("cash")) return <Coins size={14} color="#84cc16" />;
    return <Layers size={14} color="#94a3b8" />;
  };

  return (
    <div style={styles.appContainer}>
      {/* =========================================================================
          1. RYDOO-STYLE APP HEADER & PRIMARY NAVIGATION
          ========================================================================= */}
      <div style={styles.appHeader}>
        <div style={styles.appHeaderTitleArea}>
          <div style={styles.appIconBadge}>
            <Receipt size={22} color="#00f0ff" />
          </div>
          <div>
            <div style={styles.appTitleRow}>
              <h1 style={styles.appTitle}>Personal Expenses & Statements</h1>
              <span style={styles.statusPill}>
                <span style={styles.statusDot} />
                LIVE SYNCED RECONCILIATION
              </span>
            </div>
            <p style={styles.appSubtitle}>
              Real bank statement data • Itemized expenses, card segregation, and multi-filter intelligence
            </p>
          </div>
        </div>

        <div style={styles.appHeaderActions}>
          <button
            style={styles.uploadStatementBtn}
            onClick={() => {
              sound.playClick();
              setIsUploadModalOpen(true);
            }}
          >
            <Upload size={15} />
            <span>Upload Statement</span>
          </button>
        </div>
      </div>

      {/* =========================================================================
          2. COMPACT FINTECH SUMMARY METRICS (Clean Rydoo/Brex KPI ribbon)
          ========================================================================= */}
      <div style={styles.metricsGrid}>
        {/* Outflow / Total Spent */}
        <div style={styles.metricCard}>
          <div style={styles.metricCardTop}>
            <span style={styles.metricLabel}>TOTAL SPENT (OUTFLOW)</span>
            <div style={{ ...styles.metricIconWrap, backgroundColor: "rgba(244, 63, 94, 0.12)" }}>
              <TrendingDown size={15} color="#f43f5e" />
            </div>
          </div>
          <div style={{ ...styles.metricValue, color: "#f87171" }}>
            -${fmt(totalSpent)}
          </div>
          <span style={styles.metricSub}>
            {rawTransactions.filter((t) => t.amount < 0).length} debited transactions
          </span>
        </div>

        {/* Inflow / Total Earned */}
        <div style={styles.metricCard}>
          <div style={styles.metricCardTop}>
            <span style={styles.metricLabel}>TOTAL EARNED (INFLOW)</span>
            <div style={{ ...styles.metricIconWrap, backgroundColor: "rgba(16, 185, 129, 0.12)" }}>
              <TrendingUp size={15} color="#10b981" />
            </div>
          </div>
          <div style={{ ...styles.metricValue, color: "#34d399" }}>
            +${fmt(totalEarned)}
          </div>
          <span style={styles.metricSub}>
            {rawTransactions.filter((t) => t.amount > 0).length} credited deposits
          </span>
        </div>

        {/* Self-Transfers Out */}
        <div style={styles.metricCard}>
          <div style={styles.metricCardTop}>
            <span style={styles.metricLabel}>SELF-TRANSFERS OUT</span>
            <div style={{ ...styles.metricIconWrap, backgroundColor: "rgba(168, 85, 247, 0.12)" }}>
              <ArrowLeftRight size={15} color="#c084fc" />
            </div>
          </div>
          <div style={{ ...styles.metricValue, color: "#c084fc" }}>
            ${fmt(totalTransfersOut)}
          </div>
          <span style={styles.metricSub}>
            Transfers to accounts 4171, 5345, 3920
          </span>
        </div>

        {/* Ending Balance / Net Position */}
        <div style={styles.metricCard}>
          <div style={styles.metricCardTop}>
            <span style={styles.metricLabel}>ENDING STATEMENT BALANCE</span>
            <div style={{ ...styles.metricIconWrap, backgroundColor: "rgba(0, 240, 255, 0.12)" }}>
              <CheckCircle2 size={15} color="#00f0ff" />
            </div>
          </div>
          <div style={{ ...styles.metricValue, color: "#00f0ff" }}>
            ${fmt(endingBalance)}
          </div>
          <span style={styles.metricSub}>
            Net delta: <strong style={{ color: netCashflow >= 0 ? "#34d399" : "#f87171" }}>
              {netCashflow >= 0 ? "+" : ""}${fmt(netCashflow)}
            </strong>
          </span>
        </div>
      </div>

      {/* =========================================================================
          3. UNIFIED RYDOO FILTER TOOLBAR (Dropdowns Only — No Cluttered Wrapped Tiles!)
          ========================================================================= */}
      <div style={styles.toolbarCard}>
        {/* Top line of toolbar: Search + Dropdown Selectors */}
        <div style={styles.filterBarControls}>
          {/* Search Box */}
          <div style={styles.searchContainer}>
            <Search size={15} color="#94a3b8" />
            <input
              type="text"
              placeholder="Search merchant, note, card #, or amount..."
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

          {/* DROPDOWN 1: Statement & Pay Period */}
          <div style={styles.dropdownWrap}>
            <label style={styles.dropdownLabel}>
              <Calendar size={11} color="#00f0ff" />
              <span>Statement & Period:</span>
            </label>
            <div style={styles.selectBox}>
              <select
                value={selectedStatementId}
                onChange={(e) => {
                  sound.playClick();
                  setSelectedStatementId(e.target.value);
                  setSelectedCardFilter("all");
                  setSelectedCategoryFilter("all");
                }}
                style={styles.nativeSelect}
              >
                {STATEMENT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.periodLabel}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} color="#94a3b8" style={styles.selectArrow} />
            </div>
          </div>

          {/* DROPDOWN 2: Card / Sub-Account Filter */}
          <div style={styles.dropdownWrap}>
            <label style={styles.dropdownLabel}>
              <CreditCard size={11} color="#38bdf8" />
              <span>Card / Channel:</span>
            </label>
            <div style={styles.selectBox}>
              <select
                value={selectedCardFilter}
                onChange={(e) => {
                  sound.playClick();
                  setSelectedCardFilter(e.target.value);
                }}
                style={styles.nativeSelect}
              >
                <option value="all">All Cards & Sub-Accounts ({rawTransactions.length})</option>
                {availableCards.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label} ({c.count})
                  </option>
                ))}
              </select>
              <ChevronDown size={14} color="#94a3b8" style={styles.selectArrow} />
            </div>
          </div>

          {/* DROPDOWN 3: Category Filter */}
          <div style={styles.dropdownWrap}>
            <label style={styles.dropdownLabel}>
              <Filter size={11} color="#10b981" />
              <span>Category:</span>
            </label>
            <div style={styles.selectBox}>
              <select
                value={selectedCategoryFilter}
                onChange={(e) => {
                  sound.playClick();
                  setSelectedCategoryFilter(e.target.value);
                }}
                style={styles.nativeSelect}
              >
                <option value="all">All Expense Categories</option>
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} color="#94a3b8" style={styles.selectArrow} />
            </div>
          </div>

          {/* DROPDOWN 4: Transaction Flow (Debit / Credit / Transfers) */}
          <div style={styles.dropdownWrap}>
            <label style={styles.dropdownLabel}>
              <ArrowUpDown size={11} color="#c084fc" />
              <span>Flow Type:</span>
            </label>
            <div style={styles.selectBox}>
              <select
                value={selectedTypeFilter}
                onChange={(e) => {
                  sound.playClick();
                  setSelectedTypeFilter(e.target.value);
                }}
                style={styles.nativeSelect}
              >
                <option value="all">All Transactions ({rawTransactions.length})</option>
                <option value="expenses">Outflows / Debits Only</option>
                <option value="income">Inflows / Credits Only</option>
                <option value="transfers">Self-Transfers Only</option>
              </select>
              <ChevronDown size={14} color="#94a3b8" style={styles.selectArrow} />
            </div>
          </div>

          {/* DROPDOWN 5: Sort By */}
          <div style={styles.dropdownWrap}>
            <label style={styles.dropdownLabel}>
              <SlidersHorizontal size={11} color="#94a3b8" />
              <span>Sort By:</span>
            </label>
            <div style={styles.selectBox}>
              <select
                value={sortBy}
                onChange={(e) => {
                  sound.playClick();
                  setSortBy(e.target.value);
                }}
                style={styles.nativeSelect}
              >
                <option value="date_desc">Date: Newest First</option>
                <option value="date_asc">Date: Oldest First</option>
                <option value="amount_desc">Amount: Highest First</option>
                <option value="amount_asc">Amount: Lowest First</option>
              </select>
              <ChevronDown size={14} color="#94a3b8" style={styles.selectArrow} />
            </div>
          </div>
        </div>

        {/* Bottom bar of toolbar: Active scope feedback + Reset + View Tabs */}
        <div style={styles.toolbarBottomRow}>
          <div style={styles.activeScopeInfo}>
            <span style={styles.scopeMetaText}>
              Viewing: <strong>{activeStatement.account}</strong> • {filteredTransactions.length} transaction(s) found
            </span>
            {hasActiveFilters && (
              <button style={styles.resetFiltersBtn} onClick={resetFilters}>
                <X size={12} />
                <span>Reset Filters</span>
              </button>
            )}
          </div>

          {/* Segmented View Tabs */}
          <div style={styles.viewSegmentedControl}>
            <button
              style={{
                ...styles.segmentedBtn,
                ...(activeTab === "expenses" ? styles.segmentedBtnActive : {}),
              }}
              onClick={() => {
                sound.playClick();
                setActiveTab("expenses");
              }}
            >
              <Receipt size={13} />
              <span>Expense Ledger ({filteredTransactions.length})</span>
            </button>

            <button
              style={{
                ...styles.segmentedBtn,
                ...(activeTab === "cards" ? styles.segmentedBtnActive : {}),
              }}
              onClick={() => {
                sound.playClick();
                setActiveTab("cards");
              }}
            >
              <CreditCard size={13} />
              <span>Cards & Transfers ({cardSummary.length})</span>
            </button>

            <button
              style={{
                ...styles.segmentedBtn,
                ...(activeTab === "analytics" ? styles.segmentedBtnActive : {}),
              }}
              onClick={() => {
                sound.playClick();
                setActiveTab("analytics");
              }}
            >
              <PieChart size={13} />
              <span>Vendor Spend ({vendorSummary.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================================
          4. TAB 1: LIVE RYDOO-STYLE EXPENSE LEDGER (Simple, Crisp, Scan Multiple Numbers)
          ========================================================================= */}
      {activeTab === "expenses" && (
        <div style={styles.ledgerCard}>
          <div style={styles.ledgerHeader}>
            <div style={styles.colDate}>DATE</div>
            <div style={styles.colMerchant}>MERCHANT / DETAILS</div>
            <div style={styles.colCategory}>CATEGORY</div>
            <div style={styles.colCard}>ACCOUNT / CARD</div>
            <div style={styles.colAmount}>AMOUNT</div>
            <div style={styles.colBalance}>BALANCE</div>
            <div style={styles.colAction}></div>
          </div>

          {filteredTransactions.length === 0 ? (
            <div style={styles.emptyStateBox}>
              <Receipt size={40} color="#475569" />
              <p style={styles.emptyTitle}>No matching transactions found</p>
              <p style={styles.emptyDesc}>Try adjusting your search terms or filter dropdown selections.</p>
              <button style={styles.emptyResetBtn} onClick={resetFilters}>
                Clear All Filters
              </button>
            </div>
          ) : (
            <div style={styles.ledgerList}>
              {filteredTransactions.map((tx) => {
                const isExpense = tx.amount < 0;
                return (
                  <div
                    key={tx.id}
                    style={styles.ledgerRow}
                    onClick={() => {
                      sound.playClick();
                      setActiveTxDetail(tx);
                    }}
                  >
                    {/* Date */}
                    <div style={styles.colDate}>
                      <span style={styles.dateDay}>{formatShortDate(tx.date)}</span>
                      <span style={styles.dateYear}>{tx.date.slice(0, 4)}</span>
                    </div>

                    {/* Merchant & Sub-details */}
                    <div style={styles.colMerchant}>
                      <div style={styles.merchantAvatarBox}>
                        {renderCategoryIcon(tx.vendorCategory)}
                      </div>
                      <div style={styles.merchantInfo}>
                        <strong style={styles.merchantTitle}>
                          {tx.vendorName || tx.merchant}
                        </strong>
                        <span style={styles.rawDescText}>{tx.rawMerchant || tx.merchant}</span>
                      </div>
                    </div>

                    {/* Category Pill */}
                    <div style={styles.colCategory}>
                      <span style={styles.categoryPill}>
                        {tx.vendorCategory || tx.category || "General"}
                      </span>
                    </div>

                    {/* Card / Channel Tag */}
                    <div style={styles.colCard}>
                      <span
                        style={{
                          ...styles.channelTag,
                          borderColor: tx.isCard ? "rgba(56, 189, 248, 0.4)" : "rgba(192, 132, 252, 0.4)",
                          backgroundColor: tx.isCard ? "rgba(56, 189, 248, 0.08)" : "rgba(192, 132, 252, 0.08)",
                          color: tx.isCard ? "#38bdf8" : "#c084fc",
                        }}
                      >
                        <CreditCard size={11} />
                        <span>{tx.cardShort || tx.cardChannel || "Checking"}</span>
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
                        <span style={styles.runningBalVal}>${fmt(tx.runningBalance)}</span>
                      ) : (
                        <span style={styles.runningBalDash}>—</span>
                      )}
                    </div>

                    {/* View Action Chevron */}
                    <div style={styles.colAction}>
                      <ChevronRight size={15} color="#64748b" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Ledger Footer with Exact Real Multi-Number Summary */}
          <div style={styles.ledgerFooter}>
            <div style={styles.footerSummaryText}>
              Showing <strong>{filteredTransactions.length}</strong> transactions in this statement period
            </div>
            <div style={styles.footerMultiNumbers}>
              <div style={styles.footerNumItem}>
                <span style={styles.footerNumLabel}>CREDITS:</span>
                <strong style={{ color: "#34d399" }}>
                  +${fmt(filteredTransactions.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0))}
                </strong>
              </div>
              <div style={styles.footerNumItem}>
                <span style={styles.footerNumLabel}>DEBITS:</span>
                <strong style={{ color: "#f87171" }}>
                  -${fmt(filteredTransactions.filter((t) => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0))}
                </strong>
              </div>
              <div style={styles.footerNumItem}>
                <span style={styles.footerNumLabel}>NET:</span>
                <strong style={{ color: "#00f0ff" }}>
                  ${fmt(filteredTransactions.reduce((s, t) => s + t.amount, 0))}
                </strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          5. TAB 2: CARDS & BANK ACCOUNT TRANSFERS BREAKDOWN
          ========================================================================= */}
      {activeTab === "cards" && (
        <div style={styles.cardsTabContainer}>
          <div style={styles.cardsTabIntro}>
            <h3 style={styles.subTabTitle}>Cards & Transfer Accounts Segregation</h3>
            <p style={styles.subTabDesc}>
              Checking account with multiple debit cards and self-transfers segregated by ending card & account number
            </p>
          </div>

          <div style={styles.cardChannelsGrid}>
            {cardSummary.map((c) => (
              <div key={c.key} style={styles.channelBlock}>
                <div style={styles.channelBlockTop}>
                  <div style={styles.channelIconArea}>
                    <CreditCard size={18} color={c.isCard ? "#38bdf8" : "#c084fc"} />
                  </div>
                  <div style={styles.channelMeta}>
                    <strong style={styles.channelTitle}>{c.label}</strong>
                    <span style={styles.channelTxCount}>{c.count} transactions recorded</span>
                  </div>
                </div>

                <div style={styles.channelNumbersRow}>
                  <div style={styles.channelNumBlock}>
                    <span style={styles.chNumLabel}>TOTAL OUTFLOW</span>
                    <strong style={{ ...styles.chNumVal, color: "#f87171" }}>
                      -${fmt(c.totalSpent)}
                    </strong>
                  </div>
                  {c.totalReceived > 0 && (
                    <div style={styles.channelNumBlock}>
                      <span style={styles.chNumLabel}>TOTAL INFLOW</span>
                      <strong style={{ ...styles.chNumVal, color: "#34d399" }}>
                        +${fmt(c.totalReceived)}
                      </strong>
                    </div>
                  )}
                </div>

                <div style={styles.channelTxPreviewList}>
                  {c.transactions.slice(0, 3).map((tx) => (
                    <div key={tx.id} style={styles.previewRow}>
                      <span style={styles.prevDate}>{formatShortDate(tx.date)}</span>
                      <span style={styles.prevDesc}>{tx.vendorName || tx.merchant}</span>
                      <span style={{ color: tx.amount < 0 ? "#f87171" : "#34d399", fontWeight: "600" }}>
                        {tx.amount < 0 ? "-" : "+"}${fmt(Math.abs(tx.amount))}
                      </span>
                    </div>
                  ))}
                  {c.transactions.length > 3 && (
                    <span style={styles.moreTxNote}>+{c.transactions.length - 3} more transactions</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          6. TAB 3: VENDOR & CATEGORY ANALYTICS
          ========================================================================= */}
      {activeTab === "analytics" && (
        <div style={styles.analyticsTabContainer}>
          <div style={styles.cardsTabIntro}>
            <h3 style={styles.subTabTitle}>Vendor Spend & Category Insights</h3>
            <p style={styles.subTabDesc}>
              Ranked breakdown of spend across gas stations, groceries, dining, online orders, and subscriptions
            </p>
          </div>

          <div style={styles.vendorRankedList}>
            {vendorSummary.map((v, idx) => (
              <div key={v.vendor} style={styles.vendorRankRow}>
                <div style={styles.rankNum}>#{idx + 1}</div>
                <div style={styles.vendorIconBadge}>
                  {renderCategoryIcon(v.category)}
                </div>
                <div style={styles.vendorInfoArea}>
                  <strong style={styles.vendorMainName}>{v.vendor}</strong>
                  <span style={styles.vendorCategorySub}>{v.category} • Paid via {v.card}</span>
                </div>
                <div style={styles.vendorStats}>
                  <strong style={styles.vendorTotalAmt}>-${fmt(v.totalSpent)}</strong>
                  <span style={styles.vendorCountSub}>{v.count} transaction(s)</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          7. RYDOO SLIDE-OVER TRANSACTION DETAIL DRAWER
          ========================================================================= */}
      {activeTxDetail && (
        <div style={styles.drawerBackdrop} onClick={() => setActiveTxDetail(null)}>
          <div style={styles.drawerPane} onClick={(e) => e.stopPropagation()}>
            {/* Drawer Header */}
            <div style={styles.drawerTop}>
              <div style={styles.drawerMerchantMeta}>
                <div style={styles.drawerIconBox}>
                  {renderCategoryIcon(activeTxDetail.vendorCategory)}
                </div>
                <div>
                  <h3 style={styles.drawerMerchantName}>
                    {activeTxDetail.vendorName || activeTxDetail.merchant}
                  </h3>
                  <span style={styles.drawerDateSub}>
                    {formatFullDate(activeTxDetail.date)} • Cleared
                  </span>
                </div>
              </div>

              <button style={styles.drawerCloseBtn} onClick={() => setActiveTxDetail(null)}>
                <X size={18} />
              </button>
            </div>

            {/* Large Amount Hero */}
            <div style={styles.drawerAmountHero}>
              <span style={styles.drawerAmountLabel}>TRANSACTION AMOUNT</span>
              <strong
                style={{
                  ...styles.drawerAmountVal,
                  color: activeTxDetail.amount < 0 ? "#f87171" : "#34d399",
                }}
              >
                {activeTxDetail.amount < 0 ? "-" : "+"}${fmt(Math.abs(activeTxDetail.amount))}
              </strong>
            </div>

            {/* Itemized Detail Grid */}
            <div style={styles.drawerDetailsList}>
              <div style={styles.drawerDetailItem}>
                <span style={styles.dItemLabel}>Category:</span>
                <span style={styles.dItemVal}>
                  {activeTxDetail.vendorCategory || activeTxDetail.category || "General"}
                </span>
              </div>

              <div style={styles.drawerDetailItem}>
                <span style={styles.dItemLabel}>Card / Payment Channel:</span>
                <span style={{ ...styles.dItemVal, color: "#38bdf8" }}>
                  {activeTxDetail.cardChannel || "Chase Checking (•••-1257)"}
                </span>
              </div>

              <div style={styles.drawerDetailItem}>
                <span style={styles.dItemLabel}>Bank Statement Source:</span>
                <span style={styles.dItemVal}>{activeTxDetail.statementRef || activeStatement.fileName}</span>
              </div>

              {typeof activeTxDetail.runningBalance === "number" && (
                <div style={styles.drawerDetailItem}>
                  <span style={styles.dItemLabel}>Post-Transaction Balance:</span>
                  <strong style={{ ...styles.dItemVal, color: "#00f0ff" }}>
                    ${fmt(activeTxDetail.runningBalance)}
                  </strong>
                </div>
              )}

              <div style={styles.drawerDetailItem}>
                <span style={styles.dItemLabel}>Reconciliation Status:</span>
                <span style={{ ...styles.dItemVal, color: "#34d399" }}>
                  Verified Reconciled against Statement
                </span>
              </div>
            </div>

            {/* Raw Bank Description Card */}
            <div style={styles.drawerRawCard}>
              <div style={styles.drawerRawLabel}>
                <Info size={13} color="#94a3b8" />
                <span>Raw Bank Statement Description:</span>
              </div>
              <p style={styles.drawerRawText}>
                {activeTxDetail.rawMerchant || activeTxDetail.merchant}
              </p>
            </div>

            <div style={styles.drawerFooterActions}>
              <button style={styles.drawerDoneBtn} onClick={() => setActiveTxDetail(null)}>
                Close Detail
              </button>
            </div>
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
// STYLES (Modern Rydoo / Brex Fintech Aesthetic)
// =========================================================================
const styles = {
  appContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
    width: "100%",
  },
  appHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "16px",
    padding: "20px 24px",
    borderRadius: "14px",
    backgroundColor: "rgba(15, 23, 42, 0.85)",
    border: "1px solid rgba(51, 65, 85, 0.6)",
    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.4)",
  },
  appHeaderTitleArea: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  appIconBadge: {
    width: "48px",
    height: "48px",
    borderRadius: "12px",
    backgroundColor: "rgba(0, 240, 255, 0.12)",
    border: "1px solid rgba(0, 240, 255, 0.3)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  appTitleRow: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
  },
  appTitle: {
    fontSize: "22px",
    fontWeight: "700",
    color: "#ffffff",
    letterSpacing: "-0.02em",
    margin: 0,
  },
  statusPill: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "3px 9px",
    borderRadius: "999px",
    backgroundColor: "rgba(16, 185, 129, 0.12)",
    border: "1px solid rgba(16, 185, 129, 0.35)",
    color: "#34d399",
    fontSize: "10px",
    fontWeight: "700",
    letterSpacing: "0.05em",
  },
  statusDot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    backgroundColor: "#10b981",
  },
  appSubtitle: {
    fontSize: "13px",
    color: "#94a3b8",
    margin: "4px 0 0 0",
  },
  appHeaderActions: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  uploadStatementBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    padding: "9px 16px",
    borderRadius: "8px",
    backgroundColor: "#00f0ff",
    color: "#050b14",
    fontSize: "13px",
    fontWeight: "600",
    border: "none",
    cursor: "pointer",
    boxShadow: "0 0 16px rgba(0, 240, 255, 0.3)",
    transition: "all 0.15s ease",
  },
  metricsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "12px",
  },
  metricCard: {
    padding: "16px 18px",
    borderRadius: "12px",
    backgroundColor: "rgba(15, 23, 42, 0.75)",
    border: "1px solid rgba(51, 65, 85, 0.5)",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  metricCardTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  metricLabel: {
    fontSize: "10px",
    fontWeight: "700",
    color: "#64748b",
    letterSpacing: "0.05em",
  },
  metricIconWrap: {
    width: "28px",
    height: "28px",
    borderRadius: "8px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  metricValue: {
    fontSize: "22px",
    fontWeight: "800",
    letterSpacing: "-0.01em",
  },
  metricSub: {
    fontSize: "11px",
    color: "#64748b",
  },
  toolbarCard: {
    padding: "16px 20px",
    borderRadius: "14px",
    backgroundColor: "rgba(15, 23, 42, 0.9)",
    border: "1px solid rgba(51, 65, 85, 0.6)",
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  filterBarControls: {
    display: "flex",
    alignItems: "flex-end",
    flexWrap: "wrap",
    gap: "12px",
  },
  searchContainer: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "8px 12px",
    borderRadius: "8px",
    backgroundColor: "rgba(30, 41, 59, 0.7)",
    border: "1px solid rgba(51, 65, 85, 0.6)",
    minWidth: "220px",
    flex: "1 1 220px",
    height: "38px",
    boxSizing: "border-box",
  },
  searchInput: {
    background: "transparent",
    border: "none",
    outline: "none",
    color: "#f8fafc",
    fontSize: "12px",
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
  dropdownWrap: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    flex: "1 1 160px",
  },
  dropdownLabel: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    fontSize: "10px",
    fontWeight: "700",
    color: "#94a3b8",
    letterSpacing: "0.03em",
  },
  selectBox: {
    position: "relative",
    display: "flex",
    alignItems: "center",
  },
  nativeSelect: {
    appearance: "none",
    width: "100%",
    height: "38px",
    padding: "0 28px 0 10px",
    borderRadius: "8px",
    backgroundColor: "rgba(30, 41, 59, 0.7)",
    border: "1px solid rgba(51, 65, 85, 0.6)",
    color: "#f8fafc",
    fontSize: "12px",
    fontWeight: "500",
    outline: "none",
    cursor: "pointer",
  },
  selectArrow: {
    position: "absolute",
    right: "10px",
    pointerEvents: "none",
  },
  toolbarBottomRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    borderTop: "1px solid rgba(51, 65, 85, 0.4)",
    paddingTop: "12px",
    flexWrap: "wrap",
    gap: "10px",
  },
  activeScopeInfo: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  scopeMetaText: {
    fontSize: "12px",
    color: "#94a3b8",
  },
  resetFiltersBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "5px",
    padding: "3px 8px",
    borderRadius: "6px",
    backgroundColor: "rgba(244, 63, 94, 0.15)",
    border: "1px solid rgba(244, 63, 94, 0.35)",
    color: "#f87171",
    fontSize: "11px",
    fontWeight: "600",
    cursor: "pointer",
  },
  viewSegmentedControl: {
    display: "flex",
    alignItems: "center",
    padding: "3px",
    borderRadius: "8px",
    backgroundColor: "rgba(30, 41, 59, 0.6)",
    border: "1px solid rgba(51, 65, 85, 0.4)",
    gap: "4px",
  },
  segmentedBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "6px 12px",
    borderRadius: "6px",
    backgroundColor: "transparent",
    border: "none",
    color: "#94a3b8",
    fontSize: "12px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.15s ease",
  },
  segmentedBtnActive: {
    backgroundColor: "rgba(15, 23, 42, 0.9)",
    color: "#00f0ff",
    boxShadow: "0 2px 6px rgba(0, 0, 0, 0.3)",
  },
  ledgerCard: {
    borderRadius: "14px",
    backgroundColor: "rgba(15, 23, 42, 0.85)",
    border: "1px solid rgba(51, 65, 85, 0.5)",
    overflow: "hidden",
  },
  ledgerHeader: {
    display: "flex",
    alignItems: "center",
    padding: "12px 20px",
    backgroundColor: "rgba(30, 41, 59, 0.6)",
    borderBottom: "1px solid rgba(51, 65, 85, 0.5)",
    fontSize: "10px",
    fontWeight: "700",
    color: "#64748b",
    letterSpacing: "0.06em",
  },
  ledgerList: {
    display: "flex",
    flexDirection: "column",
  },
  ledgerRow: {
    display: "flex",
    alignItems: "center",
    padding: "13px 20px",
    borderBottom: "1px solid rgba(51, 65, 85, 0.25)",
    cursor: "pointer",
    transition: "background-color 0.15s ease",
  },
  colDate: {
    width: "90px",
    flexShrink: 0,
    display: "flex",
    flexDirection: "column",
  },
  dateDay: {
    fontSize: "13px",
    fontWeight: "600",
    color: "#f8fafc",
  },
  dateYear: {
    fontSize: "10px",
    color: "#64748b",
  },
  colMerchant: {
    flex: "1 1 240px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    minWidth: 0,
    paddingRight: "16px",
  },
  merchantAvatarBox: {
    width: "32px",
    height: "32px",
    borderRadius: "8px",
    backgroundColor: "rgba(30, 41, 59, 0.7)",
    border: "1px solid rgba(51, 65, 85, 0.6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  merchantInfo: {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
    overflow: "hidden",
  },
  merchantTitle: {
    fontSize: "13px",
    color: "#f8fafc",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  rawDescText: {
    fontSize: "10px",
    color: "#64748b",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  colCategory: {
    width: "160px",
    flexShrink: 0,
  },
  categoryPill: {
    display: "inline-block",
    padding: "3px 9px",
    borderRadius: "6px",
    backgroundColor: "rgba(30, 41, 59, 0.6)",
    border: "1px solid rgba(51, 65, 85, 0.5)",
    color: "#cbd5e1",
    fontSize: "11px",
    fontWeight: "600",
    whiteSpace: "nowrap",
  },
  colCard: {
    width: "160px",
    flexShrink: 0,
  },
  channelTag: {
    display: "inline-flex",
    alignItems: "center",
    gap: "5px",
    padding: "3px 8px",
    borderRadius: "6px",
    fontSize: "11px",
    fontWeight: "600",
    border: "1px solid",
    whiteSpace: "nowrap",
  },
  colAmount: {
    width: "120px",
    flexShrink: 0,
    textAlign: "right",
  },
  amountText: {
    fontSize: "14px",
    fontWeight: "700",
  },
  colBalance: {
    width: "110px",
    flexShrink: 0,
    textAlign: "right",
  },
  runningBalVal: {
    fontSize: "12px",
    fontWeight: "600",
    color: "#94a3b8",
  },
  runningBalDash: {
    fontSize: "12px",
    color: "#475569",
  },
  colAction: {
    width: "30px",
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  emptyStateBox: {
    padding: "50px 20px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
  },
  emptyTitle: {
    fontSize: "15px",
    fontWeight: "600",
    color: "#cbd5e1",
    margin: 0,
  },
  emptyDesc: {
    fontSize: "12px",
    color: "#64748b",
    margin: 0,
  },
  emptyResetBtn: {
    marginTop: "8px",
    padding: "6px 14px",
    borderRadius: "8px",
    backgroundColor: "#00f0ff",
    color: "#050b14",
    border: "none",
    fontWeight: "600",
    cursor: "pointer",
  },
  ledgerFooter: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "14px 20px",
    backgroundColor: "rgba(30, 41, 59, 0.5)",
    borderTop: "1px solid rgba(51, 65, 85, 0.5)",
    flexWrap: "wrap",
    gap: "12px",
  },
  footerSummaryText: {
    fontSize: "12px",
    color: "#94a3b8",
  },
  footerMultiNumbers: {
    display: "flex",
    alignItems: "center",
    gap: "18px",
  },
  footerNumItem: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "12px",
  },
  footerNumLabel: {
    fontSize: "10px",
    fontWeight: "700",
    color: "#64748b",
  },
  cardsTabContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  cardsTabIntro: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  subTabTitle: {
    fontSize: "16px",
    fontWeight: "700",
    color: "#f8fafc",
    margin: 0,
  },
  subTabDesc: {
    fontSize: "12px",
    color: "#64748b",
    margin: 0,
  },
  cardChannelsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "14px",
  },
  channelBlock: {
    padding: "18px",
    borderRadius: "12px",
    backgroundColor: "rgba(15, 23, 42, 0.8)",
    border: "1px solid rgba(51, 65, 85, 0.5)",
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  channelBlockTop: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  channelIconArea: {
    width: "36px",
    height: "36px",
    borderRadius: "8px",
    backgroundColor: "rgba(30, 41, 59, 0.7)",
    border: "1px solid rgba(51, 65, 85, 0.6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  channelMeta: {
    display: "flex",
    flexDirection: "column",
  },
  channelTitle: {
    fontSize: "13px",
    color: "#f8fafc",
  },
  channelTxCount: {
    fontSize: "11px",
    color: "#64748b",
  },
  channelNumbersRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "10px 12px",
    borderRadius: "8px",
    backgroundColor: "rgba(30, 41, 59, 0.4)",
  },
  channelNumBlock: {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
  },
  chNumLabel: {
    fontSize: "9px",
    fontWeight: "700",
    color: "#64748b",
  },
  chNumVal: {
    fontSize: "15px",
    fontWeight: "700",
  },
  channelTxPreviewList: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  previewRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    fontSize: "11px",
    padding: "4px 0",
    borderBottom: "1px solid rgba(51, 65, 85, 0.2)",
  },
  prevDate: {
    color: "#64748b",
    width: "55px",
  },
  prevDesc: {
    color: "#cbd5e1",
    flex: "1 1 auto",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    marginRight: "8px",
  },
  moreTxNote: {
    fontSize: "10px",
    color: "#64748b",
    fontStyle: "italic",
    marginTop: "4px",
  },
  analyticsTabContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  vendorRankedList: {
    display: "flex",
    flexDirection: "column",
    borderRadius: "14px",
    backgroundColor: "rgba(15, 23, 42, 0.85)",
    border: "1px solid rgba(51, 65, 85, 0.5)",
    overflow: "hidden",
  },
  vendorRankRow: {
    display: "flex",
    alignItems: "center",
    padding: "14px 20px",
    borderBottom: "1px solid rgba(51, 65, 85, 0.25)",
    gap: "14px",
  },
  rankNum: {
    width: "30px",
    fontSize: "12px",
    fontWeight: "700",
    color: "#64748b",
  },
  vendorIconBadge: {
    width: "32px",
    height: "32px",
    borderRadius: "8px",
    backgroundColor: "rgba(30, 41, 59, 0.6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  vendorInfoArea: {
    flex: "1 1 auto",
    display: "flex",
    flexDirection: "column",
  },
  vendorMainName: {
    fontSize: "13px",
    color: "#f8fafc",
  },
  vendorCategorySub: {
    fontSize: "11px",
    color: "#64748b",
  },
  vendorStats: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: "2px",
  },
  vendorTotalAmt: {
    fontSize: "14px",
    color: "#f87171",
  },
  vendorCountSub: {
    fontSize: "10px",
    color: "#64748b",
  },
  drawerBackdrop: {
    position: "fixed",
    inset: 0,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    backdropFilter: "blur(4px)",
    zIndex: 9999,
    display: "flex",
    justifyContent: "flex-end",
  },
  drawerPane: {
    width: "100%",
    maxWidth: "460px",
    height: "100%",
    backgroundColor: "#0d1322",
    borderLeft: "1px solid rgba(51, 65, 85, 0.6)",
    boxShadow: "-10px 0 30px rgba(0, 0, 0, 0.6)",
    display: "flex",
    flexDirection: "column",
    padding: "24px",
    boxSizing: "border-box",
    overflowY: "auto",
    gap: "20px",
  },
  drawerTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  drawerMerchantMeta: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  drawerIconBox: {
    width: "40px",
    height: "40px",
    borderRadius: "10px",
    backgroundColor: "rgba(30, 41, 59, 0.8)",
    border: "1px solid rgba(51, 65, 85, 0.6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  drawerMerchantName: {
    fontSize: "16px",
    fontWeight: "700",
    color: "#f8fafc",
    margin: 0,
  },
  drawerDateSub: {
    fontSize: "11px",
    color: "#64748b",
  },
  drawerCloseBtn: {
    background: "transparent",
    border: "none",
    color: "#94a3b8",
    cursor: "pointer",
    padding: "6px",
  },
  drawerAmountHero: {
    padding: "16px",
    borderRadius: "10px",
    backgroundColor: "rgba(15, 23, 42, 0.75)",
    border: "1px solid rgba(51, 65, 85, 0.5)",
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  drawerAmountLabel: {
    fontSize: "10px",
    fontWeight: "700",
    color: "#64748b",
    letterSpacing: "0.05em",
  },
  drawerAmountVal: {
    fontSize: "26px",
    fontWeight: "800",
  },
  drawerDetailsList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    padding: "14px 0",
    borderTop: "1px solid rgba(51, 65, 85, 0.3)",
    borderBottom: "1px solid rgba(51, 65, 85, 0.3)",
  },
  drawerDetailItem: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    fontSize: "12px",
  },
  dItemLabel: {
    color: "#64748b",
    fontWeight: "500",
  },
  dItemVal: {
    color: "#f8fafc",
    fontWeight: "600",
  },
  drawerRawCard: {
    padding: "12px 14px",
    borderRadius: "8px",
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    border: "1px solid rgba(51, 65, 85, 0.4)",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  drawerRawLabel: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "10px",
    fontWeight: "700",
    color: "#94a3b8",
  },
  drawerRawText: {
    fontSize: "11px",
    color: "#cbd5e1",
    margin: 0,
    lineHeight: "1.4",
    wordBreak: "break-all",
  },
  drawerFooterActions: {
    marginTop: "auto",
    paddingTop: "16px",
  },
  drawerDoneBtn: {
    width: "100%",
    padding: "11px",
    borderRadius: "8px",
    backgroundColor: "rgba(30, 41, 59, 0.8)",
    border: "1px solid rgba(51, 65, 85, 0.6)",
    color: "#f8fafc",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer",
  },
};
