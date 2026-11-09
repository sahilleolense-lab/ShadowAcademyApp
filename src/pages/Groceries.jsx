import React, { useState, useMemo } from "react";
import { useApp } from "../context/AppContext";
import { sound } from "../utils/audio";
import GroceryBudgetHero from "../components/grocery/GroceryBudgetHero";
import UserPointsCard from "../components/grocery/UserPointsCard";
import GroceryRequestCard from "../components/grocery/GroceryRequestCard";
import AddGroceryRequestModal from "../components/grocery/AddGroceryRequestModal";
import {
  ShoppingBag,
  Plus,
  Search,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
} from "lucide-react";

export default function Groceries() {
  const { groceryRequests } = useApp();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all"); // "all", "pending", "approved", "needs_action", "declined"
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [requesterFilter, setRequesterFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Counts for tabs
  const counts = useMemo(() => {
    return {
      all: groceryRequests.length,
      pending: groceryRequests.filter((r) => r.status === "pending").length,
      approved: groceryRequests.filter((r) => r.status === "approved").length,
      needsAction: groceryRequests.filter((r) => r.status === "needs_action").length,
      declined: groceryRequests.filter((r) => r.status === "declined").length,
      diningOut: groceryRequests.filter((r) => r.category.includes("Dining Out")).length,
    };
  }, [groceryRequests]);

  // Filtered requests
  const filteredRequests = useMemo(() => {
    return groceryRequests.filter((r) => {
      // Status
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      // Category
      if (categoryFilter !== "all" && r.category !== categoryFilter) return false;
      // Requester
      if (requesterFilter !== "all" && r.requesterId !== requesterFilter) return false;
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = r.title.toLowerCase().includes(q);
        const matchNotes = (r.notes || "").toLowerCase().includes(q);
        const matchCat = r.category.toLowerCase().includes(q);
        if (!matchTitle && !matchNotes && !matchCat) return false;
      }
      return true;
    });
  }, [groceryRequests, statusFilter, categoryFilter, requesterFilter, searchQuery]);

  return (
    <div style={styles.page}>
      {/* Cosmic Banner */}
      <div style={styles.banner}>
        <div style={styles.bannerLeft}>
          <div style={styles.iconCircle}>
            <ShoppingBag size={24} color="#10b981" />
          </div>
          <div>
            <div style={styles.titleRow}>
              <h1 style={styles.title}>Household Grocery & Dining Command</h1>
              <span style={styles.badge}>SUSTENANCE & VITALITY ENGINE</span>
            </div>
            <p style={styles.subtitle}>
              Real-time grocery budget, task-driven preference unlocks, dining out requests & approval governance by Sahil & Gloria
            </p>
          </div>
        </div>

        <button
          style={styles.addRequestBtn}
          onClick={() => {
            sound.playClick();
            setIsAddModalOpen(true);
          }}
        >
          <Plus size={16} />
          <span>New Grocery / Food Request</span>
        </button>
      </div>

      {/* Real-time Monthly Grocery Budget Hero */}
      <GroceryBudgetHero />

      {/* User Task Points & Preferences Unlocks HUD */}
      <UserPointsCard onOpenAddRequest={() => setIsAddModalOpen(true)} />

      {/* Filters & Search Control Bar */}
      <div style={styles.controlsCard}>
        {/* Status Tabs */}
        <div style={styles.statusTabsRow}>
          <button
            style={{
              ...styles.statusTab,
              ...(statusFilter === "all" ? styles.statusTabActive : {}),
            }}
            onClick={() => {
              sound.playClick();
              setStatusFilter("all");
            }}
          >
            <span>All Requests</span>
            <span style={styles.tabBadge}>{counts.all}</span>
          </button>

          <button
            style={{
              ...styles.statusTab,
              ...(statusFilter === "pending" ? styles.statusTabActivePending : {}),
            }}
            onClick={() => {
              sound.playClick();
              setStatusFilter("pending");
            }}
          >
            <Clock size={13} color="#00f0ff" />
            <span>Pending Review</span>
            {counts.pending > 0 && (
              <span style={styles.tabBadgePending}>{counts.pending}</span>
            )}
          </button>

          <button
            style={{
              ...styles.statusTab,
              ...(statusFilter === "approved" ? styles.statusTabActiveApproved : {}),
            }}
            onClick={() => {
              sound.playClick();
              setStatusFilter("approved");
            }}
          >
            <CheckCircle2 size={13} color="#10b981" />
            <span>Approved Cart</span>
            <span style={styles.tabBadgeApproved}>{counts.approved}</span>
          </button>

          <button
            style={{
              ...styles.statusTab,
              ...(statusFilter === "needs_action" ? styles.statusTabActiveAction : {}),
            }}
            onClick={() => {
              sound.playClick();
              setStatusFilter("needs_action");
            }}
          >
            <AlertCircle size={13} color="#f59e0b" />
            <span>Needs Action</span>
            {counts.needsAction > 0 && (
              <span style={styles.tabBadgeAction}>{counts.needsAction}</span>
            )}
          </button>

          <button
            style={{
              ...styles.statusTab,
              ...(statusFilter === "declined" ? styles.statusTabActiveDeclined : {}),
            }}
            onClick={() => {
              sound.playClick();
              setStatusFilter("declined");
            }}
          >
            <XCircle size={13} color="#ef4444" />
            <span>Declined</span>
            <span style={styles.tabBadge}>{counts.declined}</span>
          </button>
        </div>

        {/* Dropdown Filters & Search */}
        <div style={styles.filterInputsRow}>
          {/* Search */}
          <div style={styles.searchWrap}>
            <Search size={15} color="#94a3b8" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search items, notes, sushi, cereal..."
              style={styles.searchInput}
            />
          </div>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            style={styles.filterSelect}
          >
            <option value="all">All Categories</option>
            <option value="Groceries">🥦 Groceries & Fresh Pantry</option>
            <option value="Dining Out / Takeout">🍣 Dining Out / Takeout</option>
            <option value="Snacks & Treats">🍫 Snacks & Treats</option>
            <option value="Household Essentials">🧼 Household Essentials</option>
          </select>

          {/* Requester Filter */}
          <select
            value={requesterFilter}
            onChange={(e) => setRequesterFilter(e.target.value)}
            style={styles.filterSelect}
          >
            <option value="all">All Requesters</option>
            <option value="sahil">👑 Sahil</option>
            <option value="gloria">🌸 Gloria</option>
            <option value="evelyn">⚡ Evelyn</option>
            <option value="charlee">🛡️ Charlee</option>
          </select>
        </div>
      </div>

      {/* Requests Grid */}
      {filteredRequests.length === 0 ? (
        <div style={styles.emptyState}>
          <ShoppingBag size={48} color="#64748b" />
          <h3 style={styles.emptyTitle}>No grocery or food requests found</h3>
          <p style={styles.emptySubtitle}>
            {searchQuery || statusFilter !== "all" || categoryFilter !== "all"
              ? "Try adjusting your filters or search terms."
              : "Click '+ New Grocery / Food Request' to request groceries, snacks, or outside food!"}
          </p>
          <button
            style={styles.emptyBtn}
            onClick={() => {
              sound.playClick();
              setIsAddModalOpen(true);
            }}
          >
            <Plus size={15} />
            <span>Create First Request</span>
          </button>
        </div>
      ) : (
        <div style={styles.requestsGrid}>
          {filteredRequests.map((request) => (
            <GroceryRequestCard key={request.id} request={request} />
          ))}
        </div>
      )}

      {/* Modal */}
      <AddGroceryRequestModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />
    </div>
  );
}

const styles = {
  page: {
    maxWidth: "1280px",
    margin: "0 auto",
  },
  banner: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "24px 28px",
    borderRadius: "24px",
    background: "radial-gradient(circle at top right, rgba(16, 185, 129, 0.15) 0%, rgba(15, 23, 42, 0.8) 100%)",
    border: "1px solid rgba(16, 185, 129, 0.25)",
    boxShadow: "0 15px 35px -10px rgba(0, 0, 0, 0.6), 0 0 30px rgba(16, 185, 129, 0.1)",
    marginBottom: "24px",
    flexWrap: "wrap",
    gap: "16px",
  },
  bannerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  iconCircle: {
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
  titleRow: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
  },
  title: {
    margin: 0,
    fontSize: "22px",
    fontWeight: "800",
    color: "#ffffff",
    letterSpacing: "-0.01em",
  },
  badge: {
    fontSize: "11px",
    fontWeight: "700",
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    padding: "4px 10px",
    borderRadius: "20px",
    background: "rgba(16, 185, 129, 0.15)",
    border: "1px solid rgba(16, 185, 129, 0.35)",
    color: "#34d399",
  },
  subtitle: {
    margin: "4px 0 0 0",
    fontSize: "13px",
    color: "#94a3b8",
  },
  addRequestBtn: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "10px 18px",
    borderRadius: "14px",
    background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
    border: "none",
    color: "#ffffff",
    fontSize: "13px",
    fontWeight: "700",
    cursor: "pointer",
    boxShadow: "0 0 20px rgba(16, 185, 129, 0.35)",
    transition: "all 0.2s ease",
  },
  controlsCard: {
    background: "rgba(15, 23, 42, 0.7)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "18px",
    padding: "14px 18px",
    marginBottom: "24px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  statusTabsRow: {
    display: "flex",
    gap: "8px",
    overflowX: "auto",
    paddingBottom: "4px",
  },
  statusTab: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "7px 14px",
    borderRadius: "10px",
    background: "rgba(255, 255, 255, 0.03)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    color: "#94a3b8",
    fontSize: "12px",
    fontWeight: "600",
    cursor: "pointer",
    whiteSpace: "nowrap",
    transition: "all 0.15s ease",
  },
  statusTabActive: {
    background: "rgba(255, 255, 255, 0.12)",
    borderColor: "rgba(255, 255, 255, 0.3)",
    color: "#ffffff",
  },
  statusTabActivePending: {
    background: "rgba(0, 240, 255, 0.12)",
    borderColor: "rgba(0, 240, 255, 0.4)",
    color: "#00f0ff",
  },
  statusTabActiveApproved: {
    background: "rgba(16, 185, 129, 0.15)",
    borderColor: "rgba(16, 185, 129, 0.4)",
    color: "#34d399",
  },
  statusTabActiveAction: {
    background: "rgba(245, 158, 11, 0.15)",
    borderColor: "rgba(245, 158, 11, 0.4)",
    color: "#fef08a",
  },
  statusTabActiveDeclined: {
    background: "rgba(239, 68, 68, 0.15)",
    borderColor: "rgba(239, 68, 68, 0.4)",
    color: "#fca5a5",
  },
  tabBadge: {
    fontSize: "10px",
    fontWeight: "700",
    background: "rgba(255, 255, 255, 0.1)",
    padding: "2px 6px",
    borderRadius: "10px",
  },
  tabBadgePending: {
    fontSize: "10px",
    fontWeight: "800",
    background: "rgba(0, 240, 255, 0.25)",
    color: "#00f0ff",
    padding: "2px 6px",
    borderRadius: "10px",
  },
  tabBadgeApproved: {
    fontSize: "10px",
    fontWeight: "800",
    background: "rgba(16, 185, 129, 0.25)",
    color: "#34d399",
    padding: "2px 6px",
    borderRadius: "10px",
  },
  tabBadgeAction: {
    fontSize: "10px",
    fontWeight: "800",
    background: "rgba(245, 158, 11, 0.25)",
    color: "#fbbf24",
    padding: "2px 6px",
    borderRadius: "10px",
  },
  filterInputsRow: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
  },
  searchWrap: {
    flex: 1,
    minWidth: "200px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "rgba(3, 7, 18, 0.6)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "10px",
    padding: "8px 12px",
  },
  searchInput: {
    background: "transparent",
    border: "none",
    color: "#ffffff",
    fontSize: "12px",
    outline: "none",
    width: "100%",
  },
  filterSelect: {
    background: "rgba(3, 7, 18, 0.6)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "10px",
    padding: "8px 12px",
    color: "#cbd5e1",
    fontSize: "12px",
    outline: "none",
    cursor: "pointer",
  },
  requestsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
    gap: "18px",
    marginBottom: "40px",
  },
  emptyState: {
    background: "rgba(15, 23, 42, 0.5)",
    border: "1px dashed rgba(255, 255, 255, 0.15)",
    borderRadius: "20px",
    padding: "48px 24px",
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "10px",
    marginBottom: "40px",
  },
  emptyTitle: {
    margin: 0,
    fontSize: "18px",
    fontWeight: "700",
    color: "#ffffff",
  },
  emptySubtitle: {
    margin: 0,
    fontSize: "13px",
    color: "#94a3b8",
    maxWidth: "420px",
  },
  emptyBtn: {
    marginTop: "8px",
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 16px",
    borderRadius: "10px",
    background: "rgba(16, 185, 129, 0.15)",
    border: "1px solid rgba(16, 185, 129, 0.35)",
    color: "#34d399",
    fontSize: "12px",
    fontWeight: "600",
    cursor: "pointer",
  },
};
