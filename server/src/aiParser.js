// Local AI parser - replaces AWS Bedrock with rule-based NLP
// Parses natural language expense descriptions into structured data

const CATEGORY_KEYWORDS = {
  Food: ["food", "eat", "lunch", "dinner", "breakfast", "restaurant", "cafe", "coffee", "snack", "pizza", "burger", "swiggy", "zomato", "grocery", "groceries", "milk", "vegetables", "fruit", "bread"],
  Transport: ["transport", "taxi", "uber", "ola", "auto", "bus", "train", "metro", "fuel", "petrol", "diesel", "cab", "ride", "travel", "flight", "ticket"],
  Shopping: ["shopping", "clothes", "shirt", "shoes", "amazon", "flipkart", "mall", "store", "buy", "bought", "purchase", "dress", "jeans"],
  Bills: ["bill", "electricity", "water", "internet", "wifi", "phone", "recharge", "rent", "emi", "insurance", "subscription", "netflix", "spotify"],
  Health: ["medicine", "doctor", "hospital", "clinic", "pharmacy", "health", "gym", "medical", "tablet", "injection"],
  Entertainment: ["movie", "cinema", "game", "entertainment", "concert", "event", "party", "bar", "pub"],
  Salary: ["salary", "income", "payment", "received", "credited", "bonus", "freelance"],
  Other: []
};

function detectCategory(text) {
  const lower = text.toLowerCase();
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some((kw) => lower.includes(kw))) {
      return category;
    }
  }
  return "Other";
}

function extractAmount(text) {
  // Match patterns like ₹500, Rs 500, 500 rupees, $20, 500
  const patterns = [
    /[₹$£€rs\.]+\s*(\d+(?:\.\d{1,2})?)/i,
    /(\d+(?:\.\d{1,2})?)\s*(?:rupees?|rs\.?|inr|dollars?|\$)/i,
    /(\d+(?:\.\d{1,2})?)/
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) return parseFloat(match[1]);
  }
  return null;
}

function resolveDate(text) {
  const today = new Date();
  const lower = text.toLowerCase();

  if (lower.includes("yesterday")) {
    const d = new Date(today);
    d.setDate(d.getDate() - 1);
    return d.toISOString().split("T")[0];
  }
  if (lower.includes("tomorrow")) {
    const d = new Date(today);
    d.setDate(d.getDate() + 1);
    return d.toISOString().split("T")[0];
  }

  // "X days ago"
  const daysAgoMatch = lower.match(/(\d+)\s+days?\s+ago/);
  if (daysAgoMatch) {
    const d = new Date(today);
    d.setDate(d.getDate() - parseInt(daysAgoMatch[1]));
    return d.toISOString().split("T")[0];
  }

  // "last Monday", "last Friday" etc.
  const dayNames = ["sunday","monday","tuesday","wednesday","thursday","friday","saturday"];
  const lastDayMatch = lower.match(/last\s+(sunday|monday|tuesday|wednesday|thursday|friday|saturday)/);
  if (lastDayMatch) {
    const targetDay = dayNames.indexOf(lastDayMatch[1]);
    const d = new Date(today);
    const currentDay = d.getDay();
    let daysBack = currentDay - targetDay;
    if (daysBack <= 0) daysBack += 7;
    d.setDate(d.getDate() - daysBack);
    return d.toISOString().split("T")[0];
  }

  // Explicit date pattern YYYY-MM-DD or DD/MM/YYYY
  const isoMatch = text.match(/(\d{4}-\d{2}-\d{2})/);
  if (isoMatch) return isoMatch[1];

  const dmyMatch = text.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
  if (dmyMatch) {
    const [, d, m, y] = dmyMatch;
    return `${y}-${m.padStart(2,"0")}-${d.padStart(2,"0")}`;
  }

  return today.toISOString().split("T")[0];
}

export const handler = async (event) => {
  try {
    const { text } = JSON.parse(event.body);

    if (!text) {
      return {
        statusCode: 400,
        body: JSON.stringify({ message: "Text is required" })
      };
    }

    const amount = extractAmount(text);
    const category = detectCategory(text);
    const date = resolveDate(text);

    // Clean up description: remove amount & date words
    const description = text
      .replace(/[₹$£€]\s*\d+(?:\.\d{1,2})?/g, "")
      .replace(/\d+(?:\.\d{1,2})?\s*(?:rupees?|rs\.?|inr|dollars?)/gi, "")
      .replace(/\b(yesterday|today|tomorrow|\d+ days? ago|last \w+)\b/gi, "")
      .replace(/\s+/g, " ")
      .trim();

    const result = {
      amount: amount || 0,
      category,
      description: description || text,
      date
    };

    return {
      statusCode: 200,
      body: JSON.stringify(result)
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ message: "AI parsing failed" })
    };
  }
};