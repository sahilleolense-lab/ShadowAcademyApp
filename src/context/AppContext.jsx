// AppContext: Central State for Multi-User Life Engine, Daily Scores, Finances & AI Hub
import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import confetti from "canvas-confetti";
import { INITIAL_USERS } from "../data/initialUsers";
import { INITIAL_TASKS } from "../data/initialTasks";
import { INITIAL_FINANCES } from "../data/initialFinances";
import { INITIAL_GROCERY_BUDGET, INITIAL_GROCERY_REQUESTS } from "../data/initialGroceries";
import { sound } from "../utils/audio";

const AppContext = createContext(null);

const STORAGE_KEY_PREFIX = "shadow_academy_v2_";

export function AppProvider({ children }) {
  // 1. Users state
  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY_PREFIX + "users");
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  // 2. Active User Id
  const [activeUserId, setActiveUserId] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY_PREFIX + "active_user");
    return saved || "sahil";
  });

  // 3. Tasks state
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY_PREFIX + "tasks");
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  // 4. Finances state (accounts, bills, budgets, transactions)
  const [finances, setFinances] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY_PREFIX + "finances");
    return saved ? JSON.parse(saved) : INITIAL_FINANCES;
  });

  // 5. Scanned AI Documents history
  const [scannedDocuments, setScannedDocuments] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY_PREFIX + "scans");
    return saved ? JSON.parse(saved) : [];
  });

  // 6. Voice logs history
  const [voiceLogs, setVoiceLogs] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY_PREFIX + "voice_logs");
    return saved ? JSON.parse(saved) : [];
  });

  // 7. Gemini API Key (optional user-provided)
  const [geminiApiKey, setGeminiApiKey] = useState(() => {
    return localStorage.getItem(STORAGE_KEY_PREFIX + "gemini_key") || "";
  });

  // 8. Modals state
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [isUserSwitcherOpen, setIsUserSwitcherOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [scannerInitialTask, setScannerInitialTask] = useState(null);

  // 9. Grocery Budget & Requests state
  const [groceryBudget, setGroceryBudget] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY_PREFIX + "grocery_budget");
    return saved ? JSON.parse(saved) : INITIAL_GROCERY_BUDGET;
  });

  const [groceryRequests, setGroceryRequests] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY_PREFIX + "grocery_requests");
    return saved ? JSON.parse(saved) : INITIAL_GROCERY_REQUESTS;
  });

  // Sync state to LocalStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + "users", JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + "active_user", activeUserId);
  }, [activeUserId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + "tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + "finances", JSON.stringify(finances));
  }, [finances]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + "scans", JSON.stringify(scannedDocuments));
  }, [scannedDocuments]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + "voice_logs", JSON.stringify(voiceLogs));
  }, [voiceLogs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + "gemini_key", geminiApiKey);
  }, [geminiApiKey]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + "grocery_budget", JSON.stringify(groceryBudget));
  }, [groceryBudget]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + "grocery_requests", JSON.stringify(groceryRequests));
  }, [groceryRequests]);

  // Active User object
  const currentUser = useMemo(() => {
    return users.find((u) => u.id === activeUserId) || users[0];
  }, [users, activeUserId]);

  const isSuperAdmin = currentUser?.role === "superadmin";

  // Only Sahil and Gloria (and Super Admin) have authority to approve requests and modify grocery budget
  const isGroceryApprover = useMemo(() => {
    return activeUserId === "sahil" || activeUserId === "gloria" || isSuperAdmin;
  }, [activeUserId, isSuperAdmin]);

  // Filtered tasks for current user (or all if super admin and requested)
  const userTasks = useMemo(() => {
    if (isSuperAdmin) return tasks;
    return tasks.filter((t) => t.userId === activeUserId || t.userId === "all");
  }, [tasks, activeUserId, isSuperAdmin]);

  // Today's date string in YYYY-MM-DD
  const todayStr = useMemo(() => new Date().toLocaleDateString("en-CA"), []);

  // Today's tasks
  const todayTasks = useMemo(() => {
    return userTasks.filter((t) => t.frequency === "Daily" || (t.completionDates && t.completionDates.includes(todayStr)));
  }, [userTasks, todayStr]);

  // Dynamic Daily Score Calculation (0 - 100)
  const dailyScoreData = useMemo(() => {
    const userDaily = userTasks.filter((t) => t.frequency === "Daily");
    if (userDaily.length === 0) {
      return { score: 100, completedCount: 0, totalCount: 0, spheresStatus: {}, rank: "Astral Novice" };
    }

    const completedToday = userDaily.filter(
      (t) => t.status === "completed" || (t.completionDates && t.completionDates.includes(todayStr))
    );

    const taskRatio = completedToday.length / userDaily.length;
    let baseScore = Math.round(taskRatio * 85);

    // Streak bonus (up to 15 points)
    const streakBonus = Math.min(15, (currentUser?.streak || 1) * 2);
    const totalScore = Math.min(100, baseScore + streakBonus);

    // Rank titles based on score & level
    let rank = "Shadow Initiate";
    if (totalScore >= 95) rank = "Grand Sovereign";
    else if (totalScore >= 80) rank = "Astral Vanguard";
    else if (totalScore >= 65) rank = "Aether Sentinel";
    else if (totalScore >= 45) rank = "Cosmic Adept";

    // Spheres completion status
    const spheresStatus = {};
    ["physical", "environmental", "family", "finance", "academic", "shadow", "spiritual"].forEach((s) => {
      const sTasks = userDaily.filter((t) => t.sphereId === s);
      const sComp = sTasks.filter(
        (t) => t.status === "completed" || (t.completionDates && t.completionDates.includes(todayStr))
      );
      spheresStatus[s] = {
        total: sTasks.length,
        completed: sComp.length,
        percentage: sTasks.length > 0 ? Math.round((sComp.length / sTasks.length) * 100) : 100,
      };
    });

    return {
      score: totalScore,
      completedCount: completedToday.length,
      totalCount: userDaily.length,
      spheresStatus,
      rank,
      streakBonus,
    };
  }, [userTasks, todayStr, currentUser]);

  // Trigger celebration confetti
  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#a855f7", "#3b82f6", "#10b981", "#f59e0b", "#ec4899", "#00f0ff"],
      });
    } catch {
      // Confetti fallback
    }
  };

  // Switch Active User
  const switchUser = (userId) => {
    setActiveUserId(userId);
    sound.playClick();
  };

  // Award XP and check level progression + earn reward points
  const awardXp = (amount) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== activeUserId) return u;
        const newXp = (u.totalXp || 0) + amount;
        const newLevel = Math.floor(newXp / 300) + 1;
        const newRewardPoints = (u.rewardPoints || 0) + amount;
        if (newLevel > (u.level || 1)) {
          sound.playLevelUp();
          triggerConfetti();
        }
        return {
          ...u,
          totalXp: newXp,
          level: newLevel,
          rewardPoints: newRewardPoints,
        };
      })
    );
  };

  // Award or deduct reward points specifically for a user (used for grocery & outside food unlocks)
  const awardRewardPoints = (userId, amount) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== userId) return u;
        return {
          ...u,
          rewardPoints: Math.max(0, (u.rewardPoints || 0) + amount),
        };
      })
    );
  };

  // Toggle Task Completion
  const toggleTask = (taskId) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const isCurrentlyCompleted =
          t.status === "completed" || (t.completionDates && t.completionDates.includes(todayStr));

        let updatedDates = t.completionDates ? [...t.completionDates] : [];
        let newStatus = "completed";
        let updatedSubtasks = (t.subtasks || []).map((st) => ({ ...st }));

        if (isCurrentlyCompleted) {
          // Uncheck
          newStatus = "in progress";
          updatedDates = updatedDates.filter((d) => d !== todayStr);
          updatedSubtasks = updatedSubtasks.map((st) => ({ ...st, completed: false }));
          sound.playClick();
        } else {
          // Complete
          newStatus = "completed";
          if (!updatedDates.includes(todayStr)) {
            updatedDates.push(todayStr);
          }
          updatedSubtasks = updatedSubtasks.map((st) => ({ ...st, completed: true }));
          sound.playQuestComplete();
          awardXp(t.xp || 25);
          triggerConfetti();
        }

        return {
          ...t,
          status: newStatus,
          completionDates: updatedDates,
          subtasks: updatedSubtasks,
        };
      })
    );
  };

  // Toggle individual Subtask
  const toggleSubtask = (taskId, subtaskId) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const currentSubtasks = t.subtasks || [];
        const updatedSubtasks = currentSubtasks.map((st) =>
          st.id === subtaskId ? { ...st, completed: !st.completed } : st
        );

        const allDone = updatedSubtasks.length > 0 && updatedSubtasks.every((st) => st.completed);
        let updatedDates = t.completionDates ? [...t.completionDates] : [];
        let newStatus = t.status;

        if (allDone) {
          newStatus = "completed";
          if (!updatedDates.includes(todayStr)) {
            updatedDates.push(todayStr);
          }
          sound.playQuestComplete();
          awardXp(t.xp || 25);
          triggerConfetti();
        } else {
          if (newStatus === "completed") {
            newStatus = "in progress";
            updatedDates = updatedDates.filter((d) => d !== todayStr);
          }
          sound.playClick();
          awardXp(10);
        }

        return {
          ...t,
          status: newStatus,
          completionDates: updatedDates,
          subtasks: updatedSubtasks,
        };
      })
    );
  };

  // Add subtask to a parent task
  const addSubtask = (taskId, title) => {
    if (!title || !title.trim()) return;
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const newSub = {
          id: "sub-" + Date.now(),
          title: title.trim(),
          completed: false,
        };
        return {
          ...t,
          subtasks: [...(t.subtasks || []), newSub],
        };
      })
    );
    sound.playClick();
  };

  // Add a new task
  const addTask = (taskData) => {
    const newTask = {
      id: "task-" + Date.now(),
      userId: taskData.userId || activeUserId,
      sphereId: taskData.sphereId || "physical",
      title: taskData.title,
      description: taskData.description || "",
      xp: taskData.xp || 25,
      frequency: taskData.frequency || "Daily",
      status: taskData.status || "not started",
      priority: taskData.priority || "medium",
      duration: taskData.duration || "20 min",
      requiresProof: !!taskData.requiresProof,
      completionDates: [],
      notes: taskData.notes || "",
      subtasks: taskData.subtasks || [],
    };

    setTasks((prev) => [newTask, ...prev]);
    sound.playClick();
    return newTask;
  };

  // Edit an existing task
  const updateTask = (taskId, updates) => {
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, ...updates } : t)));
    sound.playClick();
  };

  // Delete a task
  const deleteTask = (taskId) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    sound.playClick();
  };

  // Add a new financial transaction
  const addTransaction = (txData) => {
    const newTx = {
      id: "tx-" + Date.now(),
      userId: txData.userId || activeUserId,
      date: txData.date || todayStr,
      merchant: txData.merchant || "Merchant",
      category: txData.category || "General",
      amount: parseFloat(txData.amount) || 0,
      type: txData.type || (txData.amount < 0 ? "expense" : "income"),
      status: "cleared",
      scannedFrom: txData.scannedFrom || null,
      notes: txData.notes || "",
    };

    setFinances((prev) => ({
      ...prev,
      transactions: [newTx, ...prev.transactions],
    }));

    sound.playCoins();
    awardXp(15);
    return newTx;
  };

  // Mark a recurring bill as paid
  const payBill = (billId) => {
    setFinances((prev) => {
      const targetBill = prev.bills.find((b) => b.id === billId);
      if (!targetBill) return prev;

      const updatedBills = prev.bills.map((b) => (b.id === billId ? { ...b, status: "paid" } : b));

      const autoTx = {
        id: "tx-bill-" + Date.now(),
        userId: targetBill.userId,
        date: todayStr,
        merchant: targetBill.provider || targetBill.title,
        category: targetBill.category || "Utilities",
        amount: -Math.abs(targetBill.amount),
        type: "expense",
        status: "cleared",
        notes: `Bill payment for ${targetBill.title}`,
      };

      return {
        ...prev,
        bills: updatedBills,
        transactions: [autoTx, ...prev.transactions],
      };
    });

    sound.playCoins();
    awardXp(30);
    triggerConfetti();
  };

  // Record an AI Scanned Document
  const recordScannedDoc = (scanResult) => {
    const newDoc = {
      id: "scan-" + Date.now(),
      userId: activeUserId,
      ...scanResult,
    };
    setScannedDocuments((prev) => [newDoc, ...prev]);
    sound.playCoins();
    awardXp(20);
    return newDoc;
  };

  // Record a voice command log
  const recordVoiceLog = (logData) => {
    const newLog = {
      id: "voice-" + Date.now(),
      userId: activeUserId,
      timestamp: new Date().toISOString(),
      ...logData,
    };
    setVoiceLogs((prev) => [newLog, ...prev]);
  };

  // Open scanner with an optional preselected task
  const openScannerForTask = (task) => {
    setScannerInitialTask(task);
    setIsScannerOpen(true);
  };

  // Reset demo state
  const resetToFactoryDefault = () => {
    setUsers(INITIAL_USERS);
    setActiveUserId("sahil");
    setTasks(INITIAL_TASKS);
    setFinances(INITIAL_FINANCES);
    setGroceryBudget(INITIAL_GROCERY_BUDGET);
    setGroceryRequests(INITIAL_GROCERY_REQUESTS);
    setScannedDocuments([]);
    setVoiceLogs([]);
    localStorage.clear();
    sound.playLevelUp();
  };

  // Real-time Monthly Grocery Budget Calculation
  const realTimeGroceryBudget = useMemo(() => {
    // 1. Transactions in food/grocery/dining categories
    const foodTransactions = finances.transactions.filter(
      (tx) =>
        (tx.category === "Food & Groceries" ||
          tx.category === "Dining Out" ||
          tx.category === "Groceries" ||
          tx.category === "Snacks & Treats") &&
        tx.amount < 0
    );
    const spentFromTransactions = foodTransactions.reduce((acc, tx) => acc + Math.abs(tx.amount), 0);

    // 2. Approved grocery requests awaiting purchase in store / delivery
    const approvedAwaitingPurchase = groceryRequests.filter(
      (r) => r.status === "approved" && !r.purchased
    );
    const approvedCommittedAmount = approvedAwaitingPurchase.reduce(
      (acc, r) => acc + (parseFloat(r.estimatedCost) || 0),
      0
    );

    // 3. Current monthly budget limit
    const monthlyLimit = groceryBudget.monthlyLimit || 950.0;

    // 4. Combined allocated amount and remaining balance
    const totalAllocated = spentFromTransactions + approvedCommittedAmount;
    const remaining = Math.max(0, monthlyLimit - totalAllocated);
    const percentSpent = Math.min(100, Math.round((totalAllocated / monthlyLimit) * 100));

    // 5. Category breakdown
    const categoryTotals = {
      groceries: 0,
      diningOut: 0,
      treats: 0,
      essentials: 0,
    };

    groceryRequests.forEach((r) => {
      const cost = parseFloat(r.estimatedCost) || 0;
      const cat = r.category || "";
      if (cat.includes("Dining Out")) categoryTotals.diningOut += cost;
      else if (cat.includes("Treats")) categoryTotals.treats += cost;
      else if (cat.includes("Essentials")) categoryTotals.essentials += cost;
      else categoryTotals.groceries += cost;
    });

    return {
      monthlyLimit,
      month: groceryBudget.month || "November 2026",
      spentFromTransactions,
      approvedCommittedAmount,
      totalAllocated,
      remaining,
      percentSpent,
      categoryTotals,
      approverIds: groceryBudget.approverIds || ["sahil", "gloria"],
      foodTransactionsCount: foodTransactions.length,
      approvedCount: approvedAwaitingPurchase.length,
    };
  }, [finances.transactions, groceryRequests, groceryBudget]);

  // Request a new grocery / treat item (any user can request)
  const addGroceryRequest = (requestData) => {
    const cost = parseFloat(requestData.estimatedCost) || 0;
    const pointCost = parseInt(requestData.pointCost, 10) || 0;
    const requester = users.find((u) => u.id === (requestData.requesterId || activeUserId)) || currentUser;
    const userPoints = requester.rewardPoints || 0;

    let initialStatus = "pending";
    let initialMessage = "Awaiting review from Sahil or Gloria.";
    let actionReq = null;

    if (pointCost > 0 && userPoints < pointCost) {
      initialStatus = "needs_action";
      actionReq = `Complete tasks to earn ${pointCost - userPoints} more reward points!`;
      initialMessage = `Needs Action: You need ${pointCost} reward points (current: ${userPoints}). Complete daily quests to earn eligible points!`;
    }

    const newRequest = {
      id: "greq-" + Date.now(),
      requesterId: requestData.requesterId || activeUserId,
      title: requestData.title.trim(),
      category: requestData.category || "Groceries",
      estimatedCost: cost,
      pointCost,
      priority: requestData.priority || "medium",
      notes: requestData.notes || "",
      status: initialStatus,
      reviewedBy: null,
      reviewedAt: null,
      statusMessage: initialMessage,
      createdAt: todayStr,
      actionRequired: actionReq,
      purchased: false,
    };

    setGroceryRequests((prev) => [newRequest, ...prev]);
    sound.playClick();
    return newRequest;
  };

  // Approve a grocery request (Sahil or Gloria or Super Admin only)
  const approveGroceryRequest = (requestId, approverNote = "") => {
    if (!isGroceryApprover) {
      sound.playDecline();
      alert("Permission denied. Only Sahil and Gloria have authority to approve grocery and food requests.");
      return;
    }

    setGroceryRequests((prev) =>
      prev.map((r) => {
        if (r.id !== requestId) return r;

        if (r.pointCost > 0) {
          awardRewardPoints(r.requesterId, -r.pointCost);
        }

        return {
          ...r,
          status: "approved",
          reviewedBy: activeUserId,
          reviewedAt: todayStr,
          statusMessage:
            approverNote.trim() || `Approved by ${currentUser.name}. Added to household cart & budget!`,
          actionRequired: null,
        };
      })
    );

    sound.playApproval();
    triggerConfetti();
  };

  // Decline a grocery request (Sahil or Gloria or Super Admin only)
  const declineGroceryRequest = (requestId, reason = "") => {
    if (!isGroceryApprover) {
      sound.playDecline();
      alert("Permission denied. Only Sahil and Gloria have authority to decline grocery and food requests.");
      return;
    }

    setGroceryRequests((prev) =>
      prev.map((r) => {
        if (r.id !== requestId) return r;
        return {
          ...r,
          status: "declined",
          reviewedBy: activeUserId,
          reviewedAt: todayStr,
          statusMessage: reason.trim() || `Declined by ${currentUser.name}.`,
          actionRequired: null,
        };
      })
    );

    sound.playDecline();
  };

  // Require action (e.g. complete pending tasks to gain eligible points) (Sahil or Gloria or Super Admin)
  const requireActionGroceryRequest = (requestId, taskRequirement = "") => {
    if (!isGroceryApprover) {
      sound.playDecline();
      alert("Permission denied. Only Sahil and Gloria have authority to request action.");
      return;
    }

    setGroceryRequests((prev) =>
      prev.map((r) => {
        if (r.id !== requestId) return r;
        const msg =
          taskRequirement.trim() ||
          "Complete your pending daily quests to unlock eligible preference points.";
        return {
          ...r,
          status: "needs_action",
          reviewedBy: activeUserId,
          reviewedAt: todayStr,
          actionRequired: msg,
          statusMessage: `${currentUser.name} requested action: ${msg}`,
        };
      })
    );

    sound.playVoicePing();
  };

  // Add budget to the monthly grocery pool (Sahil or Gloria or Super Admin)
  const addGroceryBudgetAmount = (amount) => {
    if (!isGroceryApprover) {
      sound.playDecline();
      alert("Permission denied. Only Sahil and Gloria can add to or modify the monthly grocery budget.");
      return;
    }
    const val = parseFloat(amount) || 0;
    setGroceryBudget((prev) => ({
      ...prev,
      monthlyLimit: (prev.monthlyLimit || 950) + val,
    }));
    sound.playLevelUp();
    triggerConfetti();
  };

  // Set / update monthly grocery budget limit (Sahil or Gloria or Super Admin)
  const updateGroceryBudgetLimit = (newLimit) => {
    if (!isGroceryApprover) {
      sound.playDecline();
      alert("Permission denied. Only Sahil and Gloria can modify the monthly grocery budget.");
      return;
    }
    const val = parseFloat(newLimit) || 0;
    setGroceryBudget((prev) => ({
      ...prev,
      monthlyLimit: val,
    }));
    sound.playCoins();
  };

  // Mark an approved item as purchased and optionally log as transaction
  const markGroceryPurchased = (requestId, logTransaction = true) => {
    const target = groceryRequests.find((r) => r.id === requestId);
    if (!target) return;

    setGroceryRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, purchased: true } : r))
    );

    if (logTransaction) {
      addTransaction({
        userId: target.requesterId,
        date: todayStr,
        merchant: target.title,
        category: "Food & Groceries",
        amount: -Math.abs(target.estimatedCost),
        type: "expense",
        notes: `Household purchase for ${target.title} (Requested by ${target.requesterId})`,
      });
    }

    sound.playCoins();
  };

  // Delete a grocery request
  const deleteGroceryRequest = (requestId) => {
    setGroceryRequests((prev) => prev.filter((r) => r.id !== requestId));
    sound.playClick();
  };

  return (
    <AppContext.Provider
      value={{
        users,
        activeUserId,
        currentUser,
        isSuperAdmin,
        isGroceryApprover,
        switchUser,
        tasks,
        userTasks,
        todayTasks,
        dailyScoreData,
        toggleTask,
        toggleSubtask,
        addSubtask,
        addTask,
        updateTask,
        deleteTask,
        openScannerForTask,
        finances,
        addTransaction,
        payBill,
        scannedDocuments,
        recordScannedDoc,
        voiceLogs,
        recordVoiceLog,
        awardXp,
        awardRewardPoints,
        triggerConfetti,
        geminiApiKey,
        setGeminiApiKey,
        resetToFactoryDefault,
        // Grocery & Food Requests System
        groceryBudget,
        groceryRequests,
        realTimeGroceryBudget,
        addGroceryRequest,
        approveGroceryRequest,
        declineGroceryRequest,
        requireActionGroceryRequest,
        addGroceryBudgetAmount,
        updateGroceryBudgetLimit,
        markGroceryPurchased,
        deleteGroceryRequest,
        // Modal states
        isScannerOpen,
        setIsScannerOpen,
        isVoiceOpen,
        setIsVoiceOpen,
        isUserSwitcherOpen,
        setIsUserSwitcherOpen,
        isSettingsOpen,
        setIsSettingsOpen,
        scannerInitialTask,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
