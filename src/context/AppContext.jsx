// AppContext: Central State for Multi-User Life Engine, Daily Scores, Finances & AI Hub
import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import confetti from "canvas-confetti";
import { INITIAL_USERS } from "../data/initialUsers";
import { INITIAL_TASKS } from "../data/initialTasks";
import { INITIAL_FINANCES } from "../data/initialFinances";
import { INITIAL_GROCERY_BUDGET, INITIAL_GROCERY_REQUESTS } from "../data/initialGroceries";
import { INITIAL_PANTRY_INVENTORY } from "../data/initialInventory";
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

  // 10. Living Pantry & Refrigerator Inventory state (Environmental Sanctuary)
  const [pantryInventory, setPantryInventory] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY_PREFIX + "pantry_inventory");
    return saved ? JSON.parse(saved) : INITIAL_PANTRY_INVENTORY;
  });

  // 11. Financial Command Scope ("joint" | "sahil" | "gloria" | "evelyn" | "charlee")
  const [financeScope, setFinanceScope] = useState(() => {
    return localStorage.getItem(STORAGE_KEY_PREFIX + "finance_scope") || "joint";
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

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + "pantry_inventory", JSON.stringify(pantryInventory));
  }, [pantryInventory]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PREFIX + "finance_scope", financeScope);
  }, [financeScope]);

  // Active User object
  const currentUser = useMemo(() => {
    return users.find((u) => u.id === activeUserId) || users[0];
  }, [users, activeUserId]);

  const isSuperAdmin = currentUser?.role === "superadmin";

  // Only Sahil and Gloria (and Super Admin) have authority to create, assign, and delete tasks
  const canManageTasks = useMemo(() => {
    return activeUserId === "sahil" || activeUserId === "gloria" || isSuperAdmin;
  }, [activeUserId, isSuperAdmin]);

  // Assignee filter for Sahil and Gloria to filter quests by family member ("all" | "charlee" | "evelyn" | "sahil" | "gloria")
  const [taskAssigneeFilter, setTaskAssigneeFilter] = useState("all");

  // Global New Task Modal state
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);
  const [newTaskDefaultSphere, setNewTaskDefaultSphere] = useState("physical");
  const [newTaskDefaultAssignee, setNewTaskDefaultAssignee] = useState("charlee");

  const openNewTaskModal = (sphereId = "physical", assigneeId = "charlee") => {
    if (!canManageTasks) return;
    setNewTaskDefaultSphere(sphereId);
    setNewTaskDefaultAssignee(assigneeId);
    setIsNewTaskModalOpen(true);
    sound.playClick();
  };

  const closeNewTaskModal = () => {
    setIsNewTaskModalOpen(false);
  };

  // Only Sahil and Gloria (and Super Admin) have authority to approve requests and modify grocery budget
  const isGroceryApprover = useMemo(() => {
    return activeUserId === "sahil" || activeUserId === "gloria" || isSuperAdmin;
  }, [activeUserId, isSuperAdmin]);

  // Personal tasks for current user (used strictly for daily score calculation & student view)
  const personalTasks = useMemo(() => {
    return tasks.filter((t) => t.userId === activeUserId || t.userId === "all");
  }, [tasks, activeUserId]);

  // Filtered tasks for current user / supervisors (Sahil & Gloria see family tasks, filtered by assignee if desired)
  const userTasks = useMemo(() => {
    if (!canManageTasks) {
      // Charlie and Evie only see tasks assigned to them or the whole family
      return personalTasks;
    }
    if (taskAssigneeFilter === "all") {
      return tasks;
    }
    return tasks.filter((t) => t.userId === taskAssigneeFilter || t.userId === "all");
  }, [tasks, canManageTasks, personalTasks, taskAssigneeFilter]);

  // Today's date string in YYYY-MM-DD
  const todayStr = useMemo(() => new Date().toLocaleDateString("en-CA"), []);

  // Today's tasks (based on personal daily quests)
  const todayTasks = useMemo(() => {
    return personalTasks.filter((t) => t.frequency === "Daily" || (t.completionDates && t.completionDates.includes(todayStr)));
  }, [personalTasks, todayStr]);

  // Dynamic Daily Score Calculation (0 - 100) based on personal quests
  const dailyScoreData = useMemo(() => {
    const userDaily = personalTasks.filter((t) => t.frequency === "Daily");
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
  }, [personalTasks, todayStr, currentUser]);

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

  // Award XP and check level progression + earn reward points for a specific user (or active user)
  const awardXp = (amount, targetUserId = null) => {
    const destUser = targetUserId || activeUserId;
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== destUser) return u;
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
          // Award XP to the assigned user
          const xpRecipient = t.userId === "all" ? activeUserId : (t.userId || activeUserId);
          awardXp(t.xp || 25, xpRecipient);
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
        const xpRecipient = t.userId === "all" ? activeUserId : (t.userId || activeUserId);

        if (allDone) {
          newStatus = "completed";
          if (!updatedDates.includes(todayStr)) {
            updatedDates.push(todayStr);
          }
          sound.playQuestComplete();
          awardXp(t.xp || 25, xpRecipient);
          triggerConfetti();
        } else {
          if (newStatus === "completed") {
            newStatus = "in progress";
            updatedDates = updatedDates.filter((d) => d !== todayStr);
          }
          sound.playClick();
          awardXp(10, xpRecipient);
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

  // Add a new task (Sahil and Gloria only)
  const addTask = (taskData) => {
    if (!canManageTasks) {
      console.warn("Only Sahil and Gloria have authority to create tasks.");
      return null;
    }
    const newTask = {
      id: "task-" + Date.now(),
      userId: taskData.userId || "charlee",
      assignedBy: activeUserId,
      sphereId: taskData.sphereId || "physical",
      title: taskData.title,
      description: taskData.description || "",
      xp: Number(taskData.xp) || 25,
      frequency: taskData.frequency || "Daily",
      status: taskData.status || "in progress",
      priority: taskData.priority || "medium",
      duration: taskData.duration || "20 min",
      requiresProof: !!taskData.requiresProof,
      completionDates: [],
      notes: taskData.notes || "",
      subtasks: taskData.subtasks || [],
      createdAt: new Date().toISOString(),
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

  // Delete a task (Sahil and Gloria only)
  const deleteTask = (taskId) => {
    if (!canManageTasks) {
      console.warn("Only Sahil and Gloria have authority to delete tasks.");
      return;
    }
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

  // Add a recurring bill / subscription
  const addBill = (billData) => {
    const newBill = {
      id: "bill-" + Date.now(),
      userId: billData.userId || activeUserId,
      payer: billData.payer || billData.userId || activeUserId,
      title: billData.title || "New Recurring Bill",
      category: billData.category || "Utilities",
      amount: parseFloat(billData.amount) || 0,
      dueDate: billData.dueDate || todayStr,
      status: billData.status || "upcoming",
      autoPay: billData.autoPay !== undefined ? billData.autoPay : true,
      provider: billData.provider || billData.title || "Provider",
      accountNumber: billData.accountNumber || "•••-9012",
      split:
        billData.split ||
        (billData.payer === "joint" ? "Shared Household Obligation" : `${billData.payer || "Personal"} Sanctuary`),
      lastPaidDate: billData.lastPaidDate || null,
      isAutoDetectedRecurring: !!billData.isAutoDetectedRecurring,
    };

    setFinances((prev) => ({
      ...prev,
      bills: [newBill, ...prev.bills],
    }));

    sound.playCoins();
    awardXp(20);
    return newBill;
  };

  // Update a recurring bill
  const updateBill = (billId, updates) => {
    setFinances((prev) => ({
      ...prev,
      bills: prev.bills.map((b) => (b.id === billId ? { ...b, ...updates } : b)),
    }));
    sound.playClick();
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
    setPantryInventory(INITIAL_PANTRY_INVENTORY);
    setFinanceScope("joint");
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

  // Dynamic Scoped Financial Calculations (Joint Treasury vs. Personal Profiles)
  const scopedFinances = useMemo(() => {
    const isJoint = financeScope === "joint";

    // 1. Scoped Accounts
    const accounts = finances.accounts.filter((a) => {
      if (isJoint) return true;
      if (financeScope === "sahil") return a.userId === "sahil" || a.userId === "joint";
      if (financeScope === "gloria") return a.userId === "gloria" || a.userId === "joint";
      return a.userId === financeScope;
    });

    const liquidAccounts = accounts.filter((a) => a.type === "checking" || a.type === "savings");
    const totalLiquidBalance = liquidAccounts.reduce((sum, a) => sum + (a.balance > 0 ? a.balance : 0), 0);
    const totalCreditDebt = accounts
      .filter((a) => a.type === "credit" || a.balance < 0)
      .reduce((sum, a) => sum + Math.abs(a.balance < 0 ? a.balance : 0), 0);
    const netWorth = totalLiquidBalance - totalCreditDebt;

    // 2. Scoped Transactions
    const transactions = finances.transactions.filter((tx) => {
      if (isJoint) return true;
      return tx.userId === financeScope;
    });

    const monthlyIncome = transactions
      .filter((tx) => tx.type === "income" || tx.amount > 0)
      .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);

    const monthlyExpense = transactions
      .filter((tx) => tx.type === "expense" || tx.amount < 0)
      .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);

    const netSavings = monthlyIncome - monthlyExpense;
    const savingsRate = monthlyIncome > 0 ? Math.round((netSavings / monthlyIncome) * 100) : 0;
    const runwayMonths = monthlyExpense > 0 ? (totalLiquidBalance / monthlyExpense).toFixed(1) : "12+";

    // 3. Scoped Bills
    const bills = finances.bills.filter((b) => {
      if (isJoint) return true;
      if (financeScope === "sahil") return b.payer === "sahil" || b.payer === "joint";
      if (financeScope === "gloria") return b.payer === "gloria" || b.payer === "joint";
      return b.payer === financeScope || b.userId === financeScope;
    });

    const upcomingBills = bills.filter((b) => b.status !== "paid");
    const upcomingBillsTotal = upcomingBills.reduce((sum, b) => sum + b.amount, 0);

    // 4. Reconciliation metrics
    const reconciledCount = transactions.filter((tx) => tx.reconciliationStatus === "reconciled").length;
    const pendingReceiptCount = transactions.filter((tx) => tx.reconciliationStatus === "pending_receipt").length;

    // 5. Co-Sovereignty breakdown (Sahil vs Gloria side-by-side)
    const sahilInflow = finances.transactions
      .filter((tx) => tx.userId === "sahil" && (tx.type === "income" || tx.amount > 0))
      .reduce((sum, tx) => sum + tx.amount, 0);
    const gloriaInflow = finances.transactions
      .filter((tx) => tx.userId === "gloria" && (tx.type === "income" || tx.amount > 0))
      .reduce((sum, tx) => sum + tx.amount, 0);

    const sahilBalance = finances.accounts
      .filter((a) => a.userId === "sahil" && a.balance > 0)
      .reduce((sum, a) => sum + a.balance, 0);
    const gloriaBalance = finances.accounts
      .filter((a) => a.userId === "gloria" && a.balance > 0)
      .reduce((sum, a) => sum + a.balance, 0);

    return {
      scope: financeScope,
      isJoint,
      accounts,
      transactions,
      bills,
      totalLiquidBalance,
      totalCreditDebt,
      netWorth,
      monthlyIncome,
      monthlyExpense,
      netSavings,
      savingsRate,
      runwayMonths,
      upcomingBillsTotal,
      reconciledCount,
      pendingReceiptCount,
      coSovereign: {
        sahilInflow,
        gloriaInflow,
        sahilBalance,
        gloriaBalance,
      },
    };
  }, [finances, financeScope]);

  // Ingest transactions from an uploaded/scanned bank statement
  const importBankStatementTransactions = (statementEntries, statementFilename = "Bank_Statement_Upload.pdf") => {
    const newTxs = statementEntries.map((entry, index) => {
      const isExpense = entry.amount < 0 || entry.type === "expense";
      return {
        id: "tx-stmt-" + Date.now() + "-" + index,
        userId: entry.userId || (financeScope === "joint" ? "sahil" : financeScope),
        date: entry.date || todayStr,
        merchant: entry.merchant || "Bank Line Item",
        category: entry.category || "General",
        amount: isExpense ? -Math.abs(entry.amount) : Math.abs(entry.amount),
        type: isExpense ? "expense" : "income",
        status: "cleared",
        importedFrom: "bank_statement",
        reconciliationStatus: isExpense ? "pending_receipt" : "cleared",
        statementRef: statementFilename,
        notes: entry.notes || `Imported statement transaction from ${statementFilename}`,
        lineItems: entry.lineItems || [],
      };
    });

    setFinances((prev) => ({
      ...prev,
      transactions: [...newTxs, ...prev.transactions],
    }));

    sound.playCoins();
    awardXp(35);
    triggerConfetti();
    return newTxs;
  };

  // Universal Bank Statement Ingestion: Handles single or multiple statements for Sahil and Gloria
  const importStatementsExecution = ({
    statements = [],
    transactions = [],
    billingUpdates = [],
    newBillsToAdd = [],
    statementFilename = "Bank_Statement.pdf",
    detectedUser = null,
  }) => {
    let allTransactions = [...transactions];
    let allBillingUpdates = [...billingUpdates];
    let allNewBills = [...newBillsToAdd];
    let filenames = [statementFilename];

    if (statements.length > 0) {
      allTransactions = [];
      allBillingUpdates = [];
      allNewBills = [];
      filenames = [];

      statements.forEach((stmt, sIdx) => {
        const sName = stmt.fileName || stmt.statementFileName || `Statement_${sIdx + 1}.pdf`;
        filenames.push(sName);
        const ownerId = stmt.detectedOwner?.userId || stmt.userId || detectedUser || activeUserId;

        (stmt.parsedData?.transactions || stmt.transactions || []).forEach((t, tIdx) => {
          allTransactions.push({
            ...t,
            id: t.id || `tx-stmt-${Date.now()}-${sIdx}-${tIdx}`,
            userId: t.userId || ownerId,
            statementRef: sName,
          });
        });

        (stmt.parsedData?.billingUpdates || stmt.billingUpdates || []).forEach((b) => {
          allBillingUpdates.push(b);
        });

        (stmt.parsedData?.newlyIdentifiedRecurringBills || stmt.newBillsToAdd || []).forEach((nb) => {
          allNewBills.push({
            ...nb,
            userId: nb.userId || ownerId,
            payer: nb.payer || nb.userId || ownerId,
          });
        });
      });
    }

    setFinances((prev) => {
      // 1. Process imported transactions
      const newTxs = allTransactions.map((t, idx) => {
        const txOwner = t.userId || detectedUser || activeUserId;
        return {
          id: t.id || "tx-stmt-" + Date.now() + "-" + idx,
          userId: txOwner,
          date: t.date || todayStr,
          merchant: t.merchant,
          category: t.category || "General",
          amount: parseFloat(t.amount) || 0,
          type: t.amount > 0 ? "income" : "expense",
          status: "cleared",
          account:
            t.account ||
            (txOwner === "gloria" ? "Capital One Checking •••9012" : "Chase Premier Checking •••4821"),
          importedFrom: "bank_statement",
          reconciliationStatus:
            t.reconciliationStatus || (t.category === "Food & Groceries" ? "pending_receipt" : "cleared"),
          statementRef: t.statementRef || filenames.join(", "),
          notes: t.notes || `Statement transaction from ${filenames.join(", ")}`,
          lineItems: t.lineItems || [],
          isRecurringCandidate: !!t.isRecurringCandidate,
          recurrenceInterval: t.recurrenceInterval || null,
          recurringConfidence: t.recurringConfidence || null,
          matchedBillId: t.matchedBillId || null,
          matchedBillTitle: t.matchedBillTitle || null,
        };
      });

      // 2. Update bills that were paid
      const updatedBills = prev.bills.map((b) => {
        const updateMatch = allBillingUpdates.find((u) => u.billId === b.id);
        if (updateMatch) {
          return {
            ...b,
            status: "paid",
            lastPaidDate: updateMatch.paidDate || todayStr,
            paidViaTxId: updateMatch.paidViaTxId || null,
          };
        }
        return b;
      });

      // 3. Add newly identified recurring bills
      const addedBills = allNewBills.map((nb, i) => {
        const billOwner = nb.userId || nb.payer || detectedUser || activeUserId;
        return {
          id: "bill-rec-" + Date.now() + "-" + i,
          userId: billOwner,
          payer: billOwner,
          title: nb.title,
          category: nb.category || "General",
          amount: parseFloat(nb.amount) || 0,
          dueDate: nb.suggestedDueDate || todayStr,
          status: "paid",
          autoPay: true,
          provider: nb.provider || nb.title,
          accountNumber: billOwner === "gloria" ? "•••-9012" : "•••-4821",
          split: billOwner === "gloria" ? "Gloria Personal Sanctuary" : "Sahil Personal Engineering",
          lastPaidDate: nb.suggestedDueDate || todayStr,
          isAutoDetectedRecurring: true,
        };
      });

      return {
        ...prev,
        bills: [...addedBills, ...updatedBills],
        transactions: [...newTxs, ...prev.transactions],
      };
    });

    sound.playCoins();
    awardXp(50 * Math.max(1, filenames.length));
    triggerConfetti();

    return {
      success: true,
      filesCount: filenames.length,
      transactionsCount: allTransactions.length,
      billsUpdatedCount: allBillingUpdates.length,
      newBillsCount: allNewBills.length,
      filenames,
    };
  };

  const importGloriaStatementExecution = importStatementsExecution;


  // Auto-feed parsed grocery/food receipt line items directly into Environmental Living Pantry
  const autoFeedReceiptLineItemsToPantry = (lineItems, receiptName = "Receipt", txId = null) => {
    if (!lineItems || lineItems.length === 0) return;

    const newPantryEntries = lineItems.map((item, idx) => {
      const lower = (item.name || "").toLowerCase();
      let category = "Pantry Staples";
      let shelfLifeDays = 30;
      let location = "Pantry - Shelf";

      if (
        lower.includes("blueberr") ||
        lower.includes("berr") ||
        lower.includes("avocado") ||
        lower.includes("spinach") ||
        lower.includes("apple") ||
        lower.includes("banana") ||
        lower.includes("salad") ||
        lower.includes("kale") ||
        lower.includes("produce")
      ) {
        category = "Produce";
        shelfLifeDays = 7;
        location = "Fridge - Crisper Drawer";
      } else if (
        lower.includes("milk") ||
        lower.includes("egg") ||
        lower.includes("yogurt") ||
        lower.includes("cheese") ||
        lower.includes("butter")
      ) {
        category = "Dairy & Eggs";
        shelfLifeDays = 14;
        location = "Fridge - Middle Rack";
      } else if (
        lower.includes("salmon") ||
        lower.includes("chicken") ||
        lower.includes("beef") ||
        lower.includes("steak") ||
        lower.includes("protein") ||
        lower.includes("whey") ||
        lower.includes("fish")
      ) {
        category = "Proteins";
        shelfLifeDays = 5;
        location = "Fridge - Cold Shelf";
      }

      return {
        id: "pantry-auto-" + Date.now() + "-" + idx,
        name: item.name,
        category,
        quantity: item.quantity || "1 unit",
        dateAdded: todayStr,
        shelfLifeDays,
        status: "in_stock",
        location,
        estimatedRestockCost: item.price || 5.99,
        reorderPriority: "medium",
        scannedFromReceipt: txId,
        notes: `Auto-cataloged from ${receiptName}`,
      };
    });

    setPantryInventory((prev) => [...newPantryEntries, ...prev]);
  };

  // Reconcile a ledger transaction with an uploaded receipt photo
  const reconcileTransaction = (txId, receiptName = "Verified Receipt Photo", extractedLineItems = []) => {
    setFinances((prev) => {
      const targetTx = prev.transactions.find((tx) => tx.id === txId);
      if (!targetTx) return prev;

      if (extractedLineItems && extractedLineItems.length > 0) {
        autoFeedReceiptLineItemsToPantry(extractedLineItems, receiptName, txId);
      }

      return {
        ...prev,
        transactions: prev.transactions.map((tx) =>
          tx.id === txId
            ? {
                ...tx,
                reconciliationStatus: "reconciled",
                matchedReceiptName: receiptName,
                lineItems: extractedLineItems.length > 0 ? extractedLineItems : tx.lineItems || [],
              }
            : tx
        ),
      };
    });

    sound.playApproval();
    triggerConfetti();
  };

  // Living Pantry actions
  const addPantryItem = (itemData) => {
    const newItem = {
      id: "pantry-" + Date.now(),
      name: itemData.name.trim(),
      category: itemData.category || "Pantry Staples",
      quantity: itemData.quantity || "1 unit",
      dateAdded: itemData.dateAdded || todayStr,
      shelfLifeDays: parseInt(itemData.shelfLifeDays, 10) || 14,
      status: itemData.status || "in_stock",
      location: itemData.location || "Pantry",
      estimatedRestockCost: parseFloat(itemData.estimatedRestockCost) || 6.99,
      reorderPriority: itemData.reorderPriority || "medium",
      scannedFromReceipt: null,
      notes: itemData.notes || "",
    };

    setPantryInventory((prev) => [newItem, ...prev]);
    sound.playClick();
    return newItem;
  };

  const updatePantryItem = (itemId, updates) => {
    setPantryInventory((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, ...updates } : item))
    );
    sound.playClick();
  };

  const cyclePantryStock = (itemId) => {
    setPantryInventory((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        let nextStatus = "in_stock";
        if (item.status === "in_stock") nextStatus = "low_stock";
        else if (item.status === "low_stock") nextStatus = "depleted";
        else nextStatus = "in_stock";

        return { ...item, status: nextStatus };
      })
    );
    sound.playClick();
  };

  const deletePantryItem = (itemId) => {
    setPantryInventory((prev) => prev.filter((item) => item.id !== itemId));
    sound.playClick();
  };

  const requestPantryRestock = (itemId) => {
    const item = pantryInventory.find((p) => p.id === itemId);
    if (!item) return;

    addGroceryRequest({
      requesterId: activeUserId,
      title: item.name,
      category:
        item.category === "Produce" || item.category === "Dairy & Eggs" || item.category === "Proteins"
          ? "Groceries"
          : "Household Essentials",
      estimatedCost: item.estimatedRestockCost || 7.5,
      pointCost: 0,
      priority: item.reorderPriority || "high",
      notes: `Restock request from Environmental Living Pantry (${item.quantity}) at ${item.location}`,
    });

    updatePantryItem(itemId, { status: "low_stock" });
    sound.playCoins();
    triggerConfetti();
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
        todayStr,
        dailyScoreData,
        // Task management authority & Assignee routing
        canManageTasks,
        taskAssigneeFilter,
        setTaskAssigneeFilter,
        isNewTaskModalOpen,
        setIsNewTaskModalOpen,
        newTaskDefaultSphere,
        setNewTaskDefaultSphere,
        newTaskDefaultAssignee,
        setNewTaskDefaultAssignee,
        openNewTaskModal,
        closeNewTaskModal,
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
        addBill,
        updateBill,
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
        // Financial Energy Hub Scoping & Reconciliation
        financeScope,
        setFinanceScope,
        scopedFinances,
        importBankStatementTransactions,
        importStatementsExecution,
        importGloriaStatementExecution,
        reconcileTransaction,
        autoFeedReceiptLineItemsToPantry,
        // Living Pantry & Refrigerator Inventory (Environmental Sphere)
        pantryInventory,
        addPantryItem,
        updatePantryItem,
        cyclePantryStock,
        deletePantryItem,
        requestPantryRestock,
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
