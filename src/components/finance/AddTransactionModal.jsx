import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { Plus, X, DollarSign, Calendar, Tag } from "lucide-react";

export default function AddTransactionModal({ isOpen, onClose }) {
  const { addTransaction, activeUserId } = useApp();

  const [type, setType] = useState("expense");
  const [merchant, setMerchant] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food & Groceries");
  const [date, setDate] = useState(new Date().toLocaleDateString("en-CA"));
  const [notes, setNotes] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!merchant.trim() || !amount) return;

    const parsedAmount = parseFloat(amount);
    const finalAmount = type === "expense" ? -Math.abs(parsedAmount) : Math.abs(parsedAmount);

    addTransaction({
      userId: activeUserId,
      merchant: merchant.trim(),
      amount: finalAmount,
      type,
      category,
      date,
      notes: notes.trim(),
    });

    onClose();
  };

  return (
    <div style={styles.backdrop} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div style={styles.header}>
          <div style={styles.titleWrap}>
            <div style={styles.iconBadge}>
              <DollarSign size={20} color="#10b981" />
            </div>
            <div>
              <h2 style={styles.title}>Record Financial Entry</h2>
              <p style={styles.subtitle}>Log manual ledger adjustment, expense, or income event</p>
            </div>
          </div>
          <button style={styles.closeBtn} onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {/* Type Toggle */}
          <div style={styles.typeToggle}>
            <button
              type="button"
              style={{
                ...styles.typeBtn,
                ...(type === "expense" ? styles.typeBtnExpenseActive : {}),
              }}
              onClick={() => setType("expense")}
            >
              Expense
            </button>
            <button
              type="button"
              style={{
                ...styles.typeBtn,
                ...(type === "income" ? styles.typeBtnIncomeActive : {}),
              }}
              onClick={() => setType("income")}
            >
              Income
            </button>
          </div>

          {/* Amount */}
          <div>
            <label style={styles.label}>Amount ($) *</label>
            <input
              type="number"
              step="0.01"
              required
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              style={styles.amountInput}
            />
          </div>

          {/* Merchant */}
          <div>
            <label style={styles.label}>Merchant / Payee / Source *</label>
            <input
              type="text"
              required
              placeholder="e.g. Whole Foods Market, Client Wire, PG&E"
              value={merchant}
              onChange={(e) => setMerchant(e.target.value)}
              style={styles.input}
            />
          </div>

          {/* Category & Date */}
          <div style={styles.twoColRow}>
            <div>
              <label style={styles.label}>Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={styles.select}
              >
                <option value="Food & Groceries">Food & Groceries</option>
                <option value="Housing">Housing & Rent</option>
                <option value="Utilities">Utilities & Internet</option>
                <option value="Health & Fitness">Health & Fitness</option>
                <option value="Tech & AI">Tech & AI Tools</option>
                <option value="Fun & Leisure">Fun & Leisure</option>
                <option value="Transportation">Transportation</option>
                <option value="Income">Income / Retainer</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label style={styles.label}>Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                style={styles.input}
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label style={styles.label}>Notes</label>
            <input
              type="text"
              placeholder="Optional notes or item breakdown"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              style={styles.input}
            />
          </div>

          <div style={styles.footerRow}>
            <button type="button" style={styles.cancelBtn} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" style={styles.submitBtn}>
              Log Transaction
            </button>
          </div>
        </form>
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
    maxWidth: "520px",
    padding: "24px",
    boxShadow: "0 25px 60px -15px rgba(0, 0, 0, 0.8)",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
    paddingBottom: "16px",
    marginBottom: "18px",
  },
  titleWrap: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  iconBadge: {
    width: "38px",
    height: "38px",
    borderRadius: "10px",
    background: "rgba(16, 185, 129, 0.15)",
    border: "1px solid rgba(16, 185, 129, 0.3)",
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
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  typeToggle: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "6px",
    background: "rgba(255, 255, 255, 0.04)",
    padding: "4px",
    borderRadius: "10px",
    border: "1px solid rgba(255, 255, 255, 0.08)",
  },
  typeBtn: {
    background: "transparent",
    border: "none",
    color: "#94a3b8",
    padding: "8px",
    borderRadius: "8px",
    fontSize: "0.85rem",
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  typeBtnExpenseActive: {
    background: "rgba(249, 115, 22, 0.2)",
    color: "#f97316",
    boxShadow: "0 0 10px rgba(249, 115, 22, 0.3)",
  },
  typeBtnIncomeActive: {
    background: "rgba(16, 185, 129, 0.2)",
    color: "#10b981",
    boxShadow: "0 0 10px rgba(16, 185, 129, 0.3)",
  },
  label: {
    display: "block",
    fontSize: "0.78rem",
    fontWeight: 600,
    color: "#cbd5e1",
    marginBottom: "5px",
  },
  amountInput: {
    width: "100%",
    background: "#090d16",
    border: "1px solid rgba(255, 255, 255, 0.15)",
    borderRadius: "10px",
    color: "#ffffff",
    padding: "12px 14px",
    fontSize: "1.3rem",
    fontWeight: 800,
    outline: "none",
  },
  input: {
    width: "100%",
    background: "#090d16",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    borderRadius: "10px",
    color: "#ffffff",
    padding: "10px 14px",
    fontSize: "0.88rem",
    outline: "none",
  },
  twoColRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "10px",
  },
  select: {
    width: "100%",
    background: "#090d16",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    borderRadius: "10px",
    color: "#ffffff",
    padding: "10px 12px",
    fontSize: "0.85rem",
    outline: "none",
  },
  footerRow: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "8px",
    borderTop: "1px solid rgba(255, 255, 255, 0.06)",
    paddingTop: "14px",
  },
  cancelBtn: {
    background: "transparent",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    color: "#94a3b8",
    padding: "8px 16px",
    borderRadius: "10px",
    fontSize: "0.85rem",
    fontWeight: 600,
    cursor: "pointer",
  },
  submitBtn: {
    background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    color: "#ffffff",
    padding: "8px 20px",
    borderRadius: "10px",
    fontSize: "0.85rem",
    fontWeight: 700,
    cursor: "pointer",
    boxShadow: "0 4px 15px rgba(16, 185, 129, 0.35)",
  },
};
