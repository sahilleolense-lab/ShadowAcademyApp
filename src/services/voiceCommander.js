// Voice-to-Text Recognition and Natural Language Command Parser

export class VoiceCommander {
  constructor(onResultCallback, onStateChangeCallback) {
    this.recognition = null;
    this.isListening = false;
    this.onResult = onResultCallback;
    this.onStateChange = onStateChangeCallback;

    this.initRecognition();
  }

  initRecognition() {
    if (typeof window === "undefined") return;

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRec) {
      this.recognition = new SpeechRec();
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = "en-US";

      this.recognition.onstart = () => {
        this.isListening = true;
        if (this.onStateChange) this.onStateChange(true);
      };

      this.recognition.onend = () => {
        this.isListening = false;
        if (this.onStateChange) this.onStateChange(false);
      };

      this.recognition.onerror = (event) => {
        console.warn("Speech recognition error:", event.error);
        this.isListening = false;
        if (this.onStateChange) this.onStateChange(false);
      };

      this.recognition.onresult = (event) => {
        let finalTranscript = "";
        let interimTranscript = "";

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        const text = finalTranscript || interimTranscript;
        if (this.onResult && text) {
          const parsedAction = this.parseCommand(text);
          this.onResult({
            rawText: text,
            isFinal: !!finalTranscript,
            parsedAction,
          });
        }
      };
    }
  }

  isSupported() {
    return !!(typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition));
  }

  start() {
    if (this.recognition && !this.isListening) {
      try {
        this.recognition.start();
      } catch (e) {
        console.warn("Speech start issue:", e);
      }
    }
  }

  stop() {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
    }
  }

  speak(text) {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.pitch = 1.05;
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  }

  /**
   * Intelligently parses conversational speech into executable actions
   */
  parseCommand(text) {
    const lower = text.toLowerCase().trim();

    // 1. Transaction / Expense detection: "spent $40 on food at whole foods", "paid 15 dollars for coffee"
    const expenseMatch = lower.match(/(?:spent|paid|bought|expense of|logged)\s*\$?(\d+(?:\.\d{1,2})?)\s*(?:dollars?)?(?:\s+(?:on|for)\s+([a-z\s]+?))?(?:\s+(?:at|from)\s+([a-z\s]+))?$/i);
    if (expenseMatch) {
      const amount = parseFloat(expenseMatch[1]);
      let item = expenseMatch[2]?.trim() || "General Expense";
      let merchant = expenseMatch[3]?.trim() || "Store";

      let category = "Food & Groceries";
      if (item.includes("uber") || item.includes("gas") || item.includes("fuel")) category = "Transportation";
      else if (item.includes("book") || item.includes("course")) category = "Academic";
      else if (item.includes("gym") || item.includes("workout")) category = "Health & Fitness";

      return {
        type: "ADD_TRANSACTION",
        summary: `Log $${amount.toFixed(2)} expense for "${item}" at ${merchant}`,
        payload: {
          amount: -Math.abs(amount),
          merchant,
          category,
          type: "expense",
          notes: `Voice log: "${text}"`,
        },
      };
    }

    // 2. Income detection: "earned 500 dollars", "received 2000 for consulting"
    const incomeMatch = lower.match(/(?:earned|received|income of|got paid)\s*\$?(\d+(?:\.\d{1,2})?)/i);
    if (incomeMatch) {
      const amount = parseFloat(incomeMatch[1]);
      return {
        type: "ADD_TRANSACTION",
        summary: `Log $${amount.toFixed(2)} income`,
        payload: {
          amount: Math.abs(amount),
          merchant: "Direct Deposit / Client",
          category: "Income",
          type: "income",
          notes: `Voice log: "${text}"`,
        },
      };
    }

    // 3. Complete Task command: "complete task pushups", "mark morning run done"
    const completeMatch = lower.match(/(?:complete|mark|finish|check off)\s*(?:task|quest)?\s*(.+)/i);
    if (completeMatch) {
      const query = completeMatch[1].replace(/done|completed|as complete/gi, "").trim();
      return {
        type: "COMPLETE_TASK",
        summary: `Mark task containing "${query}" as completed`,
        payload: { query },
      };
    }

    // 4. Pay Bill command: "pay internet bill", "pay rent"
    const payBillMatch = lower.match(/pay\s*(?:the)?\s*(.+?)(?:\s+bill)?$/i);
    if (payBillMatch) {
      const billName = payBillMatch[1].trim();
      return {
        type: "PAY_BILL",
        summary: `Pay bill: "${billName}"`,
        payload: { billName },
      };
    }

    // 5. Add Task command: "add task clean desk in environmental", "add physical quest morning stretch"
    const addTaskMatch = lower.match(/add\s*(?:a\s*)?(?:task|quest)\s*(.+)/i);
    if (addTaskMatch) {
      let content = addTaskMatch[1].trim();
      let sphereId = "physical";

      if (content.includes("environmental") || content.includes("room") || content.includes("clean") || content.includes("space")) {
        sphereId = "environmental";
      } else if (content.includes("finance") || content.includes("money") || content.includes("budget") || content.includes("bill")) {
        sphereId = "finance";
      } else if (content.includes("family") || content.includes("dinner") || content.includes("kids")) {
        sphereId = "family";
      } else if (content.includes("academic") || content.includes("study") || content.includes("read") || content.includes("code")) {
        sphereId = "academic";
      } else if (content.includes("shadow") || content.includes("journal") || content.includes("emotion")) {
        sphereId = "shadow";
      } else if (content.includes("spiritual") || content.includes("meditat") || content.includes("breath")) {
        sphereId = "spiritual";
      }

      const cleanTitle = content
        .replace(/in\s+(environmental|physical|family|finance|academic|shadow|spiritual)/gi, "")
        .trim();

      return {
        type: "ADD_TASK",
        summary: `Create new quest in ${sphereId.toUpperCase()}: "${cleanTitle}"`,
        payload: {
          title: cleanTitle.charAt(0).toUpperCase() + cleanTitle.slice(1),
          sphereId,
          xp: 25,
          frequency: "Daily",
          priority: "medium",
          duration: "20 min",
        },
      };
    }

    // 6. Grocery & Food Request command: "request grocery organic milk for 6 dollars", "request boba tea for 15 dollars", "buy sushi for 25"
    const groceryMatch = lower.match(/(?:request|add to grocery|add grocery|buy)\s*(?:item|food)?\s*(.+?)(?:\s+(?:for|costing|at)\s+\$?(\d+(?:\.\d{1,2})?))?$/i);
    if (groceryMatch && (lower.includes("grocery") || lower.includes("buy") || lower.includes("craving") || lower.includes("takeout") || lower.includes("boba") || lower.includes("snack") || lower.includes("food") || lower.includes("sushi"))) {
      let item = groceryMatch[1].replace(/grocery|to grocery list|food/gi, "").trim();
      const cost = parseFloat(groceryMatch[2]) || 12.0;

      let category = "Groceries";
      let pointCost = 0;
      if (item.includes("sushi") || item.includes("boba") || item.includes("chipotle") || item.includes("takeout") || item.includes("burger") || item.includes("pizza") || item.includes("restaurant") || item.includes("dinner")) {
        category = "Dining Out / Takeout";
        pointCost = 60;
      } else if (item.includes("snack") || item.includes("ice cream") || item.includes("chocolate") || item.includes("coffee") || item.includes("chips")) {
        category = "Snacks & Treats";
        pointCost = 35;
      }

      return {
        type: "REQUEST_GROCERY",
        summary: `Request "${item}" (${category}, ~$${cost.toFixed(2)})`,
        payload: {
          title: item.charAt(0).toUpperCase() + item.slice(1),
          category,
          estimatedCost: cost,
          pointCost,
          priority: "medium",
          notes: `Voice request: "${text}"`,
        },
      };
    }

    return {
      type: "VOICE_NOTE",
      summary: `Record voice note: "${text}"`,
      payload: { note: text },
    };
  }
}
