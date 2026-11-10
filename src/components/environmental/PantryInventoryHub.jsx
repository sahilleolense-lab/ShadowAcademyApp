import React, { useState, useMemo } from "react";
import { useApp } from "../../context/AppContext";
import { sound } from "../../utils/audio";
import {
  Refrigerator,
  ShoppingBag,
  Plus,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Trash2,
  ArrowRight,
  ScanLine,
  Search,
  Sparkles,
  X,
  RotateCcw,
} from "lucide-react";

export default function PantryInventoryHub() {
  const {
    pantryInventory,
    addPantryItem,
    cyclePantryStock,
    deletePantryItem,
    requestPantryRestock,
    setIsScannerOpen,
    todayStr,
  } = useApp();

  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [restockedItemId, setRestockedItemId] = useState(null);

  // Form state
  const [newItemName, setNewItemName] = useState("");
  const [newItemCat, setNewItemCat] = useState("Produce");
  const [newItemQty, setNewItemQty] = useState("");
  const [newItemLocation, setNewItemLocation] = useState("Fridge - Crisper");
  const [newItemShelfDays, setNewItemShelfDays] = useState("7");
  const [newItemCost, setNewItemCost] = useState("5.99");

  // Freshness calculations
  const itemsWithFreshness = useMemo(() => {
    const referenceTime = new Date(todayStr).getTime();
    return pantryInventory.map((item) => {
      const addedDate = new Date(item.dateAdded || item.createdAt || "2026-11-06");
      const elapsedDays = Math.max(
        0,
        Math.floor((referenceTime - addedDate.getTime()) / (1000 * 60 * 60 * 24))
      );
      const daysLeft = Math.max(0, item.shelfLifeDays - elapsedDays);
      const freshnessPercent = Math.min(
        100,
        Math.max(0, Math.round((daysLeft / item.shelfLifeDays) * 100))
      );
      const isExpiringSoon = daysLeft <= 3 && item.status !== "depleted";
      const isExpired = daysLeft === 0 && item.status !== "depleted";

      return {
        ...item,
        elapsedDays,
        daysLeft,
        freshnessPercent,
        isExpiringSoon,
        isExpired,
      };
    });
  }, [pantryInventory, todayStr]);

  // Counts
  const counts = useMemo(() => {
    return {
      total: pantryInventory.length,
      expiringSoon: itemsWithFreshness.filter((i) => i.isExpiringSoon || i.isExpired).length,
      lowStock: pantryInventory.filter(
        (i) => i.status === "low_stock" || i.status === "depleted"
      ).length,
    };
  }, [pantryInventory, itemsWithFreshness]);

  // Filtered items
  const filteredItems = useMemo(() => {
    return itemsWithFreshness.filter((item) => {
      if (activeCategory === "low_stock") {
        if (item.status !== "low_stock" && item.status !== "depleted") return false;
      } else if (activeCategory === "expiring") {
        if (!item.isExpiringSoon && !item.isExpired) return false;
      } else if (activeCategory !== "all") {
        if (item.category !== activeCategory) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = item.name.toLowerCase().includes(q);
        const matchLoc = (item.location || "").toLowerCase().includes(q);
        const matchNotes = (item.notes || "").toLowerCase().includes(q);
        if (!matchName && !matchLoc && !matchNotes) return false;
      }

      return true;
    });
  }, [itemsWithFreshness, activeCategory, searchQuery]);

  const handleRestock = (itemId) => {
    sound.playClick();
    requestPantryRestock(itemId);
    setRestockedItemId(itemId);
    setTimeout(() => setRestockedItemId(null), 3000);
  };

  const handleCreateItem = (e) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    addPantryItem({
      name: newItemName.trim(),
      category: newItemCat,
      quantity: newItemQty || "1 unit",
      location: newItemLocation,
      shelfLifeDays: parseInt(newItemShelfDays, 10) || 7,
      estimatedRestockCost: parseFloat(newItemCost) || 5.99,
      status: "in_stock",
    });

    setIsAddModalOpen(false);
    setNewItemName("");
    setNewItemQty("");
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <div style={styles.iconOrb}>
            <Refrigerator size={24} color="#f97316" />
          </div>
          <div>
            <div style={styles.titleLine}>
              <h3 style={styles.title}>Living Pantry & Refrigerator Inventory</h3>
              <span style={styles.ecoBadge}>ENVIRONMENTAL MATRIX</span>
            </div>
            <p style={styles.subtitle}>
              Itemized products cataloged from grocery bills & receipts with shelf-life freshness tracking & 1-click restock
            </p>
          </div>
        </div>

        <div style={styles.actionsWrap}>
          <button
            style={styles.scanBtn}
            onClick={() => {
              sound.playLaserScan();
              setIsScannerOpen(true);
            }}
            title="Scan grocery receipt to auto-populate inventory"
          >
            <ScanLine size={14} />
            <span>Scan Receipt Line Items</span>
          </button>

          <button
            style={styles.addBtn}
            onClick={() => {
              sound.playClick();
              setIsAddModalOpen(true);
            }}
          >
            <Plus size={15} />
            <span>Add Pantry Item</span>
          </button>
        </div>
      </div>

      {/* Freshness & Stock Metric Pills */}
      <div style={styles.metricRow}>
        <div style={styles.metricCard}>
          <span style={styles.metricLabel}>Total Tracked Products</span>
          <span style={styles.metricVal}>{counts.total} items</span>
        </div>
        <div style={{ ...styles.metricCard, borderColor: "rgba(245, 158, 11, 0.3)" }}>
          <span style={{ ...styles.metricLabel, color: "#f59e0b" }}>⚠️ Expiring Soon (&le;3d)</span>
          <span style={{ ...styles.metricVal, color: "#fef08a" }}>
            {counts.expiringSoon} items
          </span>
        </div>
        <div style={{ ...styles.metricCard, borderColor: "rgba(239, 68, 68, 0.3)" }}>
          <span style={{ ...styles.metricLabel, color: "#ef4444" }}>Low / Depleted Stock</span>
          <span style={{ ...styles.metricVal, color: "#fca5a5" }}>{counts.lowStock} items</span>
        </div>
      </div>

      {/* Categories & Filter Bar */}
      <div style={styles.filterRow}>
        <div style={styles.catTabs}>
          <button
            style={{
              ...styles.catTab,
              ...(activeCategory === "all" ? styles.catTabActive : {}),
            }}
            onClick={() => {
              sound.playClick();
              setActiveCategory("all");
            }}
          >
            All Products ({pantryInventory.length})
          </button>
          <button
            style={{
              ...styles.catTab,
              ...(activeCategory === "Produce" ? styles.catTabActive : {}),
            }}
            onClick={() => {
              sound.playClick();
              setActiveCategory("Produce");
            }}
          >
            🥦 Produce (7d)
          </button>
          <button
            style={{
              ...styles.catTab,
              ...(activeCategory === "Dairy & Eggs" ? styles.catTabActive : {}),
            }}
            onClick={() => {
              sound.playClick();
              setActiveCategory("Dairy & Eggs");
            }}
          >
            🥛 Dairy & Eggs (14d)
          </button>
          <button
            style={{
              ...styles.catTab,
              ...(activeCategory === "Proteins" ? styles.catTabActive : {}),
            }}
            onClick={() => {
              sound.playClick();
              setActiveCategory("Proteins");
            }}
          >
            🥩 Proteins (5d)
          </button>
          <button
            style={{
              ...styles.catTab,
              ...(activeCategory === "Pantry Staples" ? styles.catTabActive : {}),
            }}
            onClick={() => {
              sound.playClick();
              setActiveCategory("Pantry Staples");
            }}
          >
            🌾 Staples (60d)
          </button>
          <button
            style={{
              ...styles.catTab,
              ...(activeCategory === "low_stock" ? styles.catTabActiveWarn : {}),
            }}
            onClick={() => {
              sound.playClick();
              setActiveCategory("low_stock");
            }}
          >
            Needs Restock ({counts.lowStock})
          </button>
        </div>

        <div style={styles.searchWrap}>
          <Search size={14} color="#94a3b8" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search milk, avocados, olive oil..."
            style={styles.searchInput}
          />
        </div>
      </div>

      {/* Items Grid */}
      <div style={styles.itemsGrid}>
        {filteredItems.map((item) => {
          const isLow = item.status === "low_stock";
          const isDepleted = item.status === "depleted";
          const isJustRestocked = restockedItemId === item.id;

          return (
            <div
              key={item.id}
              style={{
                ...styles.itemCard,
                ...(item.isExpiringSoon ? styles.itemCardExpiring : {}),
                ...(isDepleted ? styles.itemCardDepleted : {}),
              }}
            >
              {/* Top Row: Category & Status */}
              <div style={styles.cardTop}>
                <div style={styles.catBadge}>
                  {item.category === "Produce" && "🥦 Produce"}
                  {item.category === "Dairy & Eggs" && "🥛 Dairy & Eggs"}
                  {item.category === "Proteins" && "🥩 Proteins"}
                  {item.category === "Pantry Staples" && "🌾 Staples"}
                </div>

                {/* Stock Status Cycler */}
                <button
                  style={{
                    ...styles.statusCycleBtn,
                    ...(item.status === "in_stock" ? styles.statusInStock : {}),
                    ...(isLow ? styles.statusLow : {}),
                    ...(isDepleted ? styles.statusDepleted : {}),
                  }}
                  onClick={() => cyclePantryStock(item.id)}
                  title="Click to toggle stock state: In Stock -> Low Stock -> Depleted"
                >
                  <RotateCcw size={10} />
                  <span>
                    {item.status === "in_stock" && "In Stock"}
                    {isLow && "Low Stock"}
                    {isDepleted && "Out / Depleted"}
                  </span>
                </button>
              </div>

              {/* Title & Location */}
              <div>
                <h4 style={styles.itemName}>{item.name}</h4>
                <div style={styles.qtyRow}>
                  <span style={styles.itemQty}>{item.quantity}</span>
                  <span>•</span>
                  <span style={styles.itemLoc}>{item.location}</span>
                </div>
              </div>

              {/* Freshness Countdown Bar */}
              <div style={styles.freshnessBox}>
                <div style={styles.freshnessHeader}>
                  <div style={styles.freshnessLabelRow}>
                    <Clock size={12} color="#94a3b8" />
                    <span style={styles.freshnessLabel}>Freshness Shelf-Life:</span>
                  </div>
                  <span
                    style={{
                      ...styles.freshnessDays,
                      color:
                        item.daysLeft <= 2
                          ? "#ef4444"
                          : item.daysLeft <= 4
                          ? "#f59e0b"
                          : "#10b981",
                    }}
                  >
                    {item.daysLeft > 0 ? `${item.daysLeft} days left` : "Expired / Replenish"}
                  </span>
                </div>

                <div style={styles.freshnessTrack}>
                  <div
                    style={{
                      ...styles.freshnessFill,
                      width: `${item.freshnessPercent}%`,
                      backgroundColor:
                        item.daysLeft <= 2
                          ? "#ef4444"
                          : item.daysLeft <= 4
                          ? "#f59e0b"
                          : "#10b981",
                    }}
                  />
                </div>
              </div>

              {/* Action: 1-Click Restock in Groceries */}
              <div style={styles.cardActions}>
                <button
                  style={{
                    ...styles.restockBtn,
                    ...(isJustRestocked ? styles.restockBtnDone : {}),
                  }}
                  onClick={() => handleRestock(item.id)}
                  title="Adds to Household Grocery Board for Sahil & Gloria approval"
                >
                  <ShoppingBag size={13} />
                  <span>
                    {isJustRestocked
                      ? "✓ Sent to Grocery Board!"
                      : `+ Restock (~$${item.estimatedRestockCost.toFixed(2)})`}
                  </span>
                </button>

                <button
                  style={styles.deleteBtn}
                  onClick={() => deletePantryItem(item.id)}
                  title="Remove from living pantry"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal: Add Manual Pantry Item */}
      {isAddModalOpen && (
        <div style={styles.modalBackdrop} onClick={() => setIsAddModalOpen(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <div style={styles.modalTitleWrap}>
                <Refrigerator size={20} color="#f97316" />
                <h3 style={styles.modalTitle}>Add Product to Living Pantry</h3>
              </div>
              <button
                style={styles.modalCloseBtn}
                onClick={() => setIsAddModalOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateItem} style={styles.modalForm}>
              <div style={styles.inputGroup}>
                <label style={styles.inputLabel}>Product / Ingredient Name</label>
                <input
                  type="text"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  placeholder="e.g. Organic Strawberries, Goat Cheese, Quinoa"
                  style={styles.input}
                  required
                />
              </div>

              <div style={styles.inputRow}>
                <div style={styles.inputGroup}>
                  <label style={styles.inputLabel}>Category</label>
                  <select
                    value={newItemCat}
                    onChange={(e) => {
                      const c = e.target.value;
                      setNewItemCat(c);
                      if (c === "Produce") setNewItemShelfDays("7");
                      else if (c === "Dairy & Eggs") setNewItemShelfDays("14");
                      else if (c === "Proteins") setNewItemShelfDays("5");
                      else setNewItemShelfDays("60");
                    }}
                    style={styles.select}
                  >
                    <option value="Produce">🥦 Fresh Produce (7d)</option>
                    <option value="Dairy & Eggs">🥛 Dairy & Eggs (14d)</option>
                    <option value="Proteins">🥩 Proteins & Meats (5d)</option>
                    <option value="Pantry Staples">🌾 Pantry Staples (60d)</option>
                  </select>
                </div>

                <div style={styles.inputGroup}>
                  <label style={styles.inputLabel}>Quantity</label>
                  <input
                    type="text"
                    value={newItemQty}
                    onChange={(e) => setNewItemQty(e.target.value)}
                    placeholder="e.g. 2 cartons, 1 lb"
                    style={styles.input}
                  />
                </div>
              </div>

              <div style={styles.inputRow}>
                <div style={styles.inputGroup}>
                  <label style={styles.inputLabel}>Storage Location</label>
                  <input
                    type="text"
                    value={newItemLocation}
                    onChange={(e) => setNewItemLocation(e.target.value)}
                    placeholder="e.g. Fridge - Top Shelf"
                    style={styles.input}
                  />
                </div>

                <div style={styles.inputGroup}>
                  <label style={styles.inputLabel}>Shelf-Life (Days)</label>
                  <input
                    type="number"
                    min="1"
                    value={newItemShelfDays}
                    onChange={(e) => setNewItemShelfDays(e.target.value)}
                    style={styles.input}
                  />
                </div>
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.inputLabel}>Estimated Restock Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.5"
                  value={newItemCost}
                  onChange={(e) => setNewItemCost(e.target.value)}
                  style={styles.input}
                />
              </div>

              <div style={styles.modalFooter}>
                <button
                  type="button"
                  style={styles.cancelBtn}
                  onClick={() => setIsAddModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" style={styles.submitBtn}>
                  <Plus size={15} />
                  <span>Catalog to Pantry</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    background: "rgba(15, 23, 42, 0.7)",
    border: "1px solid rgba(249, 115, 22, 0.25)",
    boxShadow: "0 15px 35px -10px rgba(0, 0, 0, 0.6), 0 0 25px rgba(249, 115, 22, 0.1)",
    borderRadius: "24px",
    padding: "24px 28px",
    marginBottom: "28px",
    backdropFilter: "blur(12px)",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    flexWrap: "wrap",
    gap: "14px",
    marginBottom: "18px",
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  iconOrb: {
    width: "48px",
    height: "48px",
    borderRadius: "14px",
    background: "rgba(249, 115, 22, 0.15)",
    border: "1px solid rgba(249, 115, 22, 0.35)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  titleLine: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  title: {
    margin: 0,
    fontSize: "19px",
    fontWeight: "700",
    color: "#ffffff",
  },
  ecoBadge: {
    fontSize: "9px",
    fontWeight: "800",
    letterSpacing: "0.08em",
    background: "rgba(249, 115, 22, 0.15)",
    border: "1px solid rgba(249, 115, 22, 0.35)",
    color: "#fb923c",
    padding: "2px 8px",
    borderRadius: "8px",
  },
  subtitle: {
    margin: "3px 0 0 0",
    fontSize: "12px",
    color: "#94a3b8",
  },
  actionsWrap: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
  },
  scanBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 14px",
    borderRadius: "12px",
    background: "rgba(0, 240, 255, 0.1)",
    border: "1px solid rgba(0, 240, 255, 0.3)",
    color: "#00f0ff",
    fontSize: "12px",
    fontWeight: "600",
    cursor: "pointer",
  },
  addBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 16px",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #f97316 0%, #ea580c 100%)",
    border: "none",
    color: "#ffffff",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
    boxShadow: "0 0 15px rgba(249, 115, 22, 0.35)",
  },
  metricRow: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "12px",
    marginBottom: "16px",
  },
  metricCard: {
    background: "rgba(3, 7, 18, 0.5)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "14px",
    padding: "12px 16px",
    display: "flex",
    flexDirection: "column",
    gap: "2px",
  },
  metricLabel: {
    fontSize: "10px",
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    color: "#94a3b8",
  },
  metricVal: {
    fontSize: "16px",
    fontWeight: "700",
    color: "#ffffff",
  },
  filterRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
    marginBottom: "18px",
  },
  catTabs: {
    display: "flex",
    gap: "6px",
    overflowX: "auto",
  },
  catTab: {
    padding: "6px 12px",
    borderRadius: "10px",
    background: "rgba(255, 255, 255, 0.04)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    color: "#cbd5e1",
    fontSize: "11px",
    fontWeight: "600",
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  catTabActive: {
    background: "rgba(249, 115, 22, 0.15)",
    borderColor: "rgba(249, 115, 22, 0.4)",
    color: "#fb923c",
  },
  catTabActiveWarn: {
    background: "rgba(239, 68, 68, 0.15)",
    borderColor: "rgba(239, 68, 68, 0.4)",
    color: "#fca5a5",
  },
  searchWrap: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "rgba(3, 7, 18, 0.6)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "10px",
    padding: "6px 12px",
    minWidth: "220px",
  },
  searchInput: {
    background: "transparent",
    border: "none",
    color: "#ffffff",
    fontSize: "11px",
    outline: "none",
    width: "100%",
  },
  itemsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
    gap: "14px",
  },
  itemCard: {
    background: "rgba(3, 7, 18, 0.55)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "16px",
    padding: "16px",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    transition: "all 0.15s ease",
  },
  itemCardExpiring: {
    border: "1px solid rgba(245, 158, 11, 0.35)",
    boxShadow: "0 0 15px rgba(245, 158, 11, 0.1)",
  },
  itemCardDepleted: {
    opacity: 0.75,
    border: "1px dashed rgba(239, 68, 68, 0.3)",
  },
  cardTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  catBadge: {
    fontSize: "10px",
    fontWeight: "700",
    color: "#cbd5e1",
    background: "rgba(255, 255, 255, 0.05)",
    padding: "2px 8px",
    borderRadius: "8px",
  },
  statusCycleBtn: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    padding: "2px 8px",
    borderRadius: "8px",
    fontSize: "10px",
    fontWeight: "700",
    cursor: "pointer",
    border: "none",
  },
  statusInStock: {
    background: "rgba(16, 185, 129, 0.15)",
    color: "#34d399",
  },
  statusLow: {
    background: "rgba(245, 158, 11, 0.18)",
    color: "#fef08a",
  },
  statusDepleted: {
    background: "rgba(239, 68, 68, 0.18)",
    color: "#fca5a5",
  },
  itemName: {
    margin: 0,
    fontSize: "14px",
    fontWeight: "700",
    color: "#ffffff",
  },
  qtyRow: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "11px",
    color: "#94a3b8",
    marginTop: "2px",
  },
  itemQty: {
    color: "#cbd5e1",
  },
  itemLoc: {
    color: "#64748b",
  },
  freshnessBox: {
    background: "rgba(255, 255, 255, 0.03)",
    borderRadius: "10px",
    padding: "8px 10px",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  freshnessHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  freshnessLabelRow: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
  },
  freshnessLabel: {
    fontSize: "10px",
    color: "#94a3b8",
  },
  freshnessDays: {
    fontSize: "10px",
    fontWeight: "700",
  },
  freshnessTrack: {
    height: "5px",
    borderRadius: "3px",
    background: "rgba(255, 255, 255, 0.08)",
    overflow: "hidden",
  },
  freshnessFill: {
    height: "100%",
    borderRadius: "3px",
    transition: "width 0.3s ease",
  },
  cardActions: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginTop: "2px",
  },
  restockBtn: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "6px",
    padding: "6px 12px",
    borderRadius: "10px",
    background: "rgba(249, 115, 22, 0.15)",
    border: "1px solid rgba(249, 115, 22, 0.35)",
    color: "#fb923c",
    fontSize: "11px",
    fontWeight: "700",
    cursor: "pointer",
    transition: "all 0.15s ease",
  },
  restockBtnDone: {
    background: "rgba(16, 185, 129, 0.2)",
    borderColor: "#10b981",
    color: "#34d399",
  },
  deleteBtn: {
    background: "transparent",
    border: "none",
    color: "#64748b",
    cursor: "pointer",
    padding: "6px",
    display: "flex",
    alignItems: "center",
  },
  modalBackdrop: {
    position: "fixed",
    inset: 0,
    backgroundColor: "rgba(3, 7, 18, 0.8)",
    backdropFilter: "blur(8px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
    padding: "20px",
  },
  modal: {
    width: "100%",
    maxWidth: "460px",
    background: "rgba(15, 23, 42, 0.95)",
    border: "1px solid rgba(249, 115, 22, 0.3)",
    borderRadius: "24px",
    padding: "24px",
    color: "#ffffff",
  },
  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
  },
  modalTitleWrap: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  modalTitle: {
    margin: 0,
    fontSize: "17px",
    fontWeight: "700",
  },
  modalCloseBtn: {
    background: "transparent",
    border: "none",
    color: "#94a3b8",
    cursor: "pointer",
  },
  modalForm: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  inputGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    flex: 1,
  },
  inputRow: {
    display: "flex",
    gap: "10px",
  },
  inputLabel: {
    fontSize: "11px",
    fontWeight: "600",
    color: "#cbd5e1",
  },
  input: {
    background: "rgba(3, 7, 18, 0.7)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    borderRadius: "10px",
    padding: "8px 12px",
    color: "#ffffff",
    fontSize: "12px",
    outline: "none",
  },
  select: {
    background: "rgba(3, 7, 18, 0.7)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    borderRadius: "10px",
    padding: "8px 12px",
    color: "#ffffff",
    fontSize: "12px",
    outline: "none",
    cursor: "pointer",
  },
  modalFooter: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "8px",
    marginTop: "8px",
  },
  cancelBtn: {
    padding: "8px 14px",
    borderRadius: "10px",
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    color: "#94a3b8",
    fontSize: "12px",
    cursor: "pointer",
  },
  submitBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 16px",
    borderRadius: "10px",
    background: "linear-gradient(135deg, #f97316 0%, #ea580c 100%)",
    border: "none",
    color: "#ffffff",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
    boxShadow: "0 0 15px rgba(249, 115, 22, 0.3)",
  },
};
