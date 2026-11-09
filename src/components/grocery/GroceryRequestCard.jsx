import React, { useState } from "react";
import { useApp } from "../../context/AppContext";
import { sound } from "../../utils/audio";
import {
  Check,
  X,
  AlertCircle,
  Clock,
  CheckCircle2,
  Trash2,
  ShoppingCart,
  Zap,
  ShieldCheck,
} from "lucide-react";
import ActionRequiredModal from "./ActionRequiredModal";

export default function GroceryRequestCard({ request }) {
  const {
    users,
    activeUserId,
    isGroceryApprover,
    approveGroceryRequest,
    declineGroceryRequest,
    markGroceryPurchased,
    deleteGroceryRequest,
  } = useApp();

  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [isDeclining, setIsDeclining] = useState(false);
  const [declineReason, setDeclineReason] = useState("");

  const requester = users.find((u) => u.id === request.requesterId) || {
    name: request.requesterId,
    avatar: "👤",
  };

  const reviewer = request.reviewedBy
    ? users.find((u) => u.id === request.reviewedBy)
    : null;

  const isPending = request.status === "pending";
  const isApproved = request.status === "approved";
  const isDeclined = request.status === "declined";
  const isNeedsAction = request.status === "needs_action";
  const isMyRequest = request.requesterId === activeUserId;

  const handleApprove = () => {
    sound.playClick();
    approveGroceryRequest(request.id);
  };

  const handleDeclineSubmit = (e) => {
    e.preventDefault();
    declineGroceryRequest(request.id, declineReason);
    setIsDeclining(false);
  };

  return (
    <div
      style={{
        ...styles.card,
        ...(isApproved ? styles.cardApproved : {}),
        ...(isNeedsAction ? styles.cardNeedsAction : {}),
        ...(isDeclined ? styles.cardDeclined : {}),
      }}
    >
      {/* Top Requester Row */}
      <div style={styles.topRow}>
        <div style={styles.requesterInfo}>
          <div style={styles.requesterAvatar}>
            <span style={styles.avatarEmoji}>{requester.avatar}</span>
          </div>
          <div>
            <div style={styles.requesterNameRow}>
              <span style={styles.requesterName}>{requester.name}</span>
              <span style={styles.requestDate}>{request.createdAt}</span>
            </div>
            <span style={styles.categoryBadge}>{request.category}</span>
          </div>
        </div>

        {/* Cost & Points Badges */}
        <div style={styles.badgesCol}>
          <span style={styles.costBadge}>${request.estimatedCost.toFixed(2)}</span>
          {request.pointCost > 0 ? (
            <span style={styles.pointsBadge}>
              <Zap size={11} color="#00f0ff" />
              <span>{request.pointCost} Pts</span>
            </span>
          ) : (
            <span style={styles.freeBadge}>Essential (0 Pts)</span>
          )}
        </div>
      </div>

      {/* Item Title & Notes */}
      <div style={styles.contentWrap}>
        <h4 style={styles.title}>{request.title}</h4>
        {request.notes && <p style={styles.notes}>"{request.notes}"</p>}
      </div>

      {/* Real-time Status Banner */}
      <div
        style={{
          ...styles.statusBanner,
          ...(isApproved ? styles.statusApproved : {}),
          ...(isNeedsAction ? styles.statusNeedsAction : {}),
          ...(isDeclined ? styles.statusDeclined : {}),
          ...(isPending ? styles.statusPending : {}),
        }}
      >
        <div style={styles.statusIconWrap}>
          {isApproved && <CheckCircle2 size={16} color="#10b981" />}
          {isPending && <Clock size={16} color="#00f0ff" />}
          {isNeedsAction && <AlertCircle size={16} color="#f59e0b" />}
          {isDeclined && <X size={16} color="#ef4444" />}
        </div>
        <div style={styles.statusTextWrap}>
          <div style={styles.statusHeadingRow}>
            <span style={styles.statusTitle}>
              {isApproved && "Approved"}
              {isPending && "Pending Approval (Sahil or Gloria)"}
              {isNeedsAction && "Needs Action: Quests Required"}
              {isDeclined && "Declined"}
            </span>
            {reviewer && (
              <span style={styles.reviewerTag}>
                Reviewed by {reviewer.avatar} {reviewer.name}
              </span>
            )}
          </div>
          <span style={styles.statusMessage}>{request.statusMessage}</span>
          {request.actionRequired && (
            <div style={styles.actionRequiredBox}>
              <strong>Required Quest Action:</strong> {request.actionRequired}
            </div>
          )}
        </div>
      </div>

      {/* Approver Action Bar (Sahil & Gloria & Admin Only) */}
      {isGroceryApprover && (isPending || isNeedsAction) && !isDeclining && (
        <div style={styles.approverBar}>
          <div style={styles.approverBarLabel}>
            <ShieldCheck size={13} color="#10b981" />
            <span>Authorizer Actions:</span>
          </div>
          <div style={styles.approverBtns}>
            <button
              style={styles.approveBtn}
              onClick={handleApprove}
              title="Approve request and add to household shopping list"
            >
              <Check size={14} />
              <span>Approve</span>
            </button>
            <button
              style={styles.needsActionBtn}
              onClick={() => setIsActionModalOpen(true)}
              title="Require task completion to unlock points"
            >
              <AlertCircle size={14} />
              <span>Require Action</span>
            </button>
            <button
              style={styles.declineBtn}
              onClick={() => setIsDeclining(true)}
              title="Decline with reason"
            >
              <X size={14} />
              <span>Decline</span>
            </button>
          </div>
        </div>
      )}

      {/* Inline Decline Form */}
      {isDeclining && (
        <form onSubmit={handleDeclineSubmit} style={styles.declineForm}>
          <input
            type="text"
            value={declineReason}
            onChange={(e) => setDeclineReason(e.target.value)}
            placeholder="Reason for declining (e.g. budget cap, healthy substitute)..."
            style={styles.declineInput}
            autoFocus
            required
          />
          <div style={styles.declineFormBtns}>
            <button
              type="button"
              style={styles.cancelDeclineBtn}
              onClick={() => setIsDeclining(false)}
            >
              Cancel
            </button>
            <button type="submit" style={styles.confirmDeclineBtn}>
              Confirm Decline
            </button>
          </div>
        </form>
      )}

      {/* Approved Item Shopping & Cart Controls */}
      {isApproved && (
        <div style={styles.purchasedRow}>
          {request.purchased ? (
            <span style={styles.purchasedTag}>
              <Check size={14} color="#10b981" />
              <span>Purchased & Cleared in Ledger</span>
            </span>
          ) : (
            <button
              style={styles.purchaseBtn}
              onClick={() => markGroceryPurchased(request.id, true)}
              title="Mark as purchased and automatically record transaction in financial ledger"
            >
              <ShoppingCart size={14} />
              <span>Mark Bought & Log Expense</span>
            </button>
          )}

          {(isMyRequest || isGroceryApprover) && (
            <button
              style={styles.deleteBtn}
              onClick={() => deleteGroceryRequest(request.id)}
              title="Remove request"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      )}

      {/* If Declined or Non-Approver Pending */}
      {!isApproved && (isMyRequest || isGroceryApprover) && (
        <div style={styles.footerRow}>
          <span style={styles.governanceNotice}>
            {!isGroceryApprover ? "Awaiting decision by Sahil or Gloria" : ""}
          </span>
          <button
            style={styles.deleteBtn}
            onClick={() => deleteGroceryRequest(request.id)}
            title="Delete request"
          >
            <Trash2 size={14} />
          </button>
        </div>
      )}

      <ActionRequiredModal
        isOpen={isActionModalOpen}
        onClose={() => setIsActionModalOpen(false)}
        request={request}
      />
    </div>
  );
}

const styles = {
  card: {
    background: "rgba(15, 23, 42, 0.75)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "20px",
    padding: "20px",
    display: "flex",
    flexDirection: "column",
    gap: "14px",
    position: "relative",
    backdropFilter: "blur(12px)",
    transition: "all 0.25s ease",
    boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.5)",
  },
  cardApproved: {
    border: "1px solid rgba(16, 185, 129, 0.35)",
    boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 0 20px rgba(16, 185, 129, 0.1)",
  },
  cardNeedsAction: {
    border: "1px solid rgba(245, 158, 11, 0.35)",
    boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 0 20px rgba(245, 158, 11, 0.1)",
  },
  cardDeclined: {
    border: "1px solid rgba(239, 68, 68, 0.25)",
    opacity: 0.85,
  },
  topRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  requesterInfo: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  requesterAvatar: {
    width: "40px",
    height: "40px",
    borderRadius: "12px",
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.12)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarEmoji: {
    fontSize: "20px",
  },
  requesterNameRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  requesterName: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#ffffff",
  },
  requestDate: {
    fontSize: "11px",
    color: "#64748b",
  },
  categoryBadge: {
    fontSize: "10px",
    fontWeight: "600",
    color: "#94a3b8",
    background: "rgba(255, 255, 255, 0.05)",
    padding: "2px 8px",
    borderRadius: "10px",
    marginTop: "2px",
    display: "inline-block",
  },
  badgesCol: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: "4px",
  },
  costBadge: {
    fontSize: "17px",
    fontWeight: "800",
    color: "#ffffff",
    fontVariantNumeric: "tabular-nums",
  },
  pointsBadge: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    background: "rgba(0, 240, 255, 0.12)",
    border: "1px solid rgba(0, 240, 255, 0.3)",
    borderRadius: "10px",
    padding: "3px 8px",
    fontSize: "11px",
    fontWeight: "700",
    color: "#00f0ff",
  },
  freeBadge: {
    fontSize: "10px",
    fontWeight: "600",
    color: "#94a3b8",
  },
  contentWrap: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  title: {
    margin: 0,
    fontSize: "16px",
    fontWeight: "700",
    color: "#ffffff",
    lineHeight: "1.3",
  },
  notes: {
    margin: 0,
    fontSize: "12px",
    color: "#94a3b8",
    fontStyle: "italic",
  },
  statusBanner: {
    borderRadius: "14px",
    padding: "12px 14px",
    display: "flex",
    alignItems: "flex-start",
    gap: "10px",
    background: "rgba(3, 7, 18, 0.6)",
    border: "1px solid rgba(255, 255, 255, 0.06)",
  },
  statusApproved: {
    background: "rgba(16, 185, 129, 0.1)",
    border: "1px solid rgba(16, 185, 129, 0.25)",
  },
  statusPending: {
    background: "rgba(0, 240, 255, 0.08)",
    border: "1px solid rgba(0, 240, 255, 0.2)",
  },
  statusNeedsAction: {
    background: "rgba(245, 158, 11, 0.1)",
    border: "1px solid rgba(245, 158, 11, 0.3)",
  },
  statusDeclined: {
    background: "rgba(239, 68, 68, 0.1)",
    border: "1px solid rgba(239, 68, 68, 0.2)",
  },
  statusIconWrap: {
    marginTop: "2px",
  },
  statusTextWrap: {
    display: "flex",
    flexDirection: "column",
    gap: "3px",
    flex: 1,
  },
  statusHeadingRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "6px",
  },
  statusTitle: {
    fontSize: "12px",
    fontWeight: "700",
    color: "#ffffff",
  },
  reviewerTag: {
    fontSize: "10px",
    color: "#94a3b8",
  },
  statusMessage: {
    fontSize: "11px",
    color: "#cbd5e1",
    lineHeight: "1.4",
  },
  actionRequiredBox: {
    marginTop: "4px",
    fontSize: "11px",
    color: "#fef08a",
    background: "rgba(245, 158, 11, 0.15)",
    padding: "6px 8px",
    borderRadius: "6px",
    border: "1px solid rgba(245, 158, 11, 0.3)",
  },
  approverBar: {
    background: "rgba(3, 7, 18, 0.5)",
    border: "1px solid rgba(16, 185, 129, 0.2)",
    borderRadius: "12px",
    padding: "10px 12px",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  approverBarLabel: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "11px",
    fontWeight: "700",
    color: "#34d399",
  },
  approverBtns: {
    display: "flex",
    gap: "8px",
    flexWrap: "wrap",
  },
  approveBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "6px 14px",
    borderRadius: "8px",
    background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
    border: "none",
    color: "#ffffff",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
    boxShadow: "0 0 10px rgba(16, 185, 129, 0.3)",
  },
  needsActionBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "6px 12px",
    borderRadius: "8px",
    background: "rgba(245, 158, 11, 0.15)",
    border: "1px solid rgba(245, 158, 11, 0.35)",
    color: "#fef08a",
    fontSize: "12px",
    fontWeight: "600",
    cursor: "pointer",
  },
  declineBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "6px 12px",
    borderRadius: "8px",
    background: "rgba(239, 68, 68, 0.12)",
    border: "1px solid rgba(239, 68, 68, 0.3)",
    color: "#fca5a5",
    fontSize: "12px",
    fontWeight: "600",
    cursor: "pointer",
  },
  declineForm: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    background: "rgba(3, 7, 18, 0.6)",
    padding: "10px",
    borderRadius: "10px",
  },
  declineInput: {
    background: "rgba(15, 23, 42, 0.9)",
    border: "1px solid rgba(239, 68, 68, 0.4)",
    borderRadius: "8px",
    padding: "8px 12px",
    color: "#ffffff",
    fontSize: "12px",
    outline: "none",
  },
  declineFormBtns: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "8px",
  },
  cancelDeclineBtn: {
    padding: "5px 10px",
    borderRadius: "6px",
    background: "transparent",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    color: "#94a3b8",
    fontSize: "11px",
    cursor: "pointer",
  },
  confirmDeclineBtn: {
    padding: "5px 12px",
    borderRadius: "6px",
    background: "#ef4444",
    border: "none",
    color: "#ffffff",
    fontSize: "11px",
    fontWeight: "700",
    cursor: "pointer",
  },
  purchasedRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: "6px",
    borderTop: "1px solid rgba(255, 255, 255, 0.06)",
  },
  purchasedTag: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "12px",
    fontWeight: "600",
    color: "#34d399",
  },
  purchaseBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "7px 14px",
    borderRadius: "10px",
    background: "rgba(16, 185, 129, 0.15)",
    border: "1px solid rgba(16, 185, 129, 0.35)",
    color: "#6ee7b7",
    fontSize: "12px",
    fontWeight: "600",
    cursor: "pointer",
  },
  footerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: "6px",
    borderTop: "1px solid rgba(255, 255, 255, 0.06)",
  },
  governanceNotice: {
    fontSize: "11px",
    color: "#64748b",
  },
  deleteBtn: {
    background: "transparent",
    border: "none",
    color: "#64748b",
    cursor: "pointer",
    padding: "4px",
    display: "flex",
    alignItems: "center",
    transition: "color 0.2s ease",
  },
};
