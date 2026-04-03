import { google } from "googleapis";
import { response } from "../utils.js";

// Receipt parsing patterns for Indian services
const RECEIPT_PATTERNS = [
  // Swiggy
  {
    sender: /swiggy/i,
    amount: /(?:₹|Rs\.?|INR)\s*([\d,]+(?:\.\d{1,2})?)/i,
    category: "FOOD",
    label: "Swiggy Order"
  },
  // Zomato
  {
    sender: /zomato/i,
    amount: /(?:₹|Rs\.?|INR)\s*([\d,]+(?:\.\d{1,2})?)/i,
    category: "FOOD",
    label: "Zomato Order"
  },
  // Amazon
  {
    sender: /amazon/i,
    amount: /(?:₹|Rs\.?|INR)\s*([\d,]+(?:\.\d{1,2})?)/i,
    category: "SHOPPING",
    label: "Amazon Purchase"
  },
  // Flipkart
  {
    sender: /flipkart/i,
    amount: /(?:₹|Rs\.?|INR)\s*([\d,]+(?:\.\d{1,2})?)/i,
    category: "SHOPPING",
    label: "Flipkart Purchase"
  },
  // Myntra
  {
    sender: /myntra/i,
    amount: /(?:₹|Rs\.?|INR)\s*([\d,]+(?:\.\d{1,2})?)/i,
    category: "SHOPPING",
    label: "Myntra Purchase"
  },
  // PhonePe
  {
    sender: /phonepe/i,
    amount: /(?:₹|Rs\.?|INR)\s*([\d,]+(?:\.\d{1,2})?)/i,
    category: "OTHER",
    label: "PhonePe Payment"
  },
  // Google Pay
  {
    sender: /google\s*pay|gpay/i,
    amount: /(?:₹|Rs\.?|INR)\s*([\d,]+(?:\.\d{1,2})?)/i,
    category: "OTHER",
    label: "Google Pay Payment"
  },
  // Paytm
  {
    sender: /paytm/i,
    amount: /(?:₹|Rs\.?|INR)\s*([\d,]+(?:\.\d{1,2})?)/i,
    category: "OTHER",
    label: "Paytm Payment"
  },
  // Uber / Ola
  {
    sender: /uber|ola/i,
    amount: /(?:₹|Rs\.?|INR)\s*([\d,]+(?:\.\d{1,2})?)/i,
    category: "TRANSPORT",
    label: "Ride"
  },
  // Netflix
  {
    sender: /netflix/i,
    amount: /(?:₹|Rs\.?|INR)\s*([\d,]+(?:\.\d{1,2})?)/i,
    category: "ENTERTAINMENT",
    label: "Netflix Subscription"
  },
  // Spotify
  {
    sender: /spotify/i,
    amount: /(?:₹|Rs\.?|INR)\s*([\d,]+(?:\.\d{1,2})?)/i,
    category: "ENTERTAINMENT",
    label: "Spotify Subscription"
  },
  // Electricity / Utility bills
  {
    sender: /electricity|power|bescom|tata\s*power/i,
    amount: /(?:₹|Rs\.?|INR)\s*([\d,]+(?:\.\d{1,2})?)/i,
    category: "BILLS",
    label: "Electricity Bill"
  },
  // Airtel / Jio / Vi
  {
    sender: /airtel|jio|vodafone|idea|\bvi\b/i,
    amount: /(?:₹|Rs\.?|INR)\s*([\d,]+(?:\.\d{1,2})?)/i,
    category: "BILLS",
    label: "Mobile Recharge"
  },
  // Generic receipt/order/payment emails
  {
    sender: /receipt|order|invoice|payment|transaction/i,
    amount: /(?:total|amount|paid|charged|debited)[:\s]*(?:₹|Rs\.?|INR)?\s*([\d,]+(?:\.\d{1,2})?)/i,
    category: "OTHER",
    label: "Payment"
  }
];

function getOAuth2Client() {
  return new google.auth.OAuth2(
    process.env.GMAIL_CLIENT_ID,
    process.env.GMAIL_CLIENT_SECRET,
    process.env.GMAIL_REDIRECT_URI || "http://localhost:3001/gmail/callback"
  );
}

// Generate OAuth URL for user to authorize
export const handleGetAuthUrl = async () => {
  try {
    const clientId = process.env.GMAIL_CLIENT_ID;
    const clientSecret = process.env.GMAIL_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      return response(400, {
        message: "Gmail integration not configured. Add GMAIL_CLIENT_ID and GMAIL_CLIENT_SECRET to server .env"
      });
    }

    const oauth2Client = getOAuth2Client();
    const authUrl = oauth2Client.generateAuthUrl({
      access_type: "offline",
      scope: ["https://www.googleapis.com/auth/gmail.readonly"],
      prompt: "consent"
    });

    return response(200, { authUrl });
  } catch (err) {
    return response(500, { message: "Failed to generate auth URL" });
  }
};

// Exchange authorization code for tokens
export const handleGmailCallback = async (event) => {
  try {
    const { code } = event.queryStringParameters || {};

    if (!code) {
      return response(400, { message: "Authorization code is required" });
    }

    const oauth2Client = getOAuth2Client();
    const { tokens } = await oauth2Client.getToken(code);

    return response(200, {
      message: "Gmail connected successfully",
      tokens: {
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        expiry_date: tokens.expiry_date
      }
    });
  } catch (err) {
    return response(500, { message: "Failed to connect Gmail" });
  }
};

// Parse email body/snippet to extract expense data
function parseReceipt(from, subject, snippet, date) {
  const combinedText = `${from} ${subject} ${snippet}`;
  
  for (const pattern of RECEIPT_PATTERNS) {
    if (pattern.sender.test(from) || pattern.sender.test(subject)) {
      const amountMatch = combinedText.match(pattern.amount);
      if (amountMatch) {
        const amount = parseFloat(amountMatch[1].replace(/,/g, ""));
        if (amount > 0 && amount < 500000) {
          // Refine label from subject
          let description = subject.length > 60 ? subject.substring(0, 60) + "..." : subject;
          
          return {
            amount,
            category: pattern.category,
            description,
            label: pattern.label,
            date: new Date(date).toISOString().split("T")[0],
            source: from,
            type: "expense"
          };
        }
      }
    }
  }

  return null;
}

// Fetch and parse receipts from Gmail
export const handleImportReceipts = async (event, decoded) => {
  try {
    const body = event.body ? JSON.parse(event.body) : {};
    const { access_token, refresh_token, days = 30 } = body;

    if (!access_token) {
      return response(400, { message: "Gmail access token is required" });
    }

    const oauth2Client = getOAuth2Client();
    oauth2Client.setCredentials({
      access_token,
      refresh_token
    });

    const gmail = google.gmail({ version: "v1", auth: oauth2Client });

    // Search for receipt/order emails from the last N days
    const afterDate = new Date();
    afterDate.setDate(afterDate.getDate() - days);
    const afterStr = `${afterDate.getFullYear()}/${String(afterDate.getMonth() + 1).padStart(2, "0")}/${String(afterDate.getDate()).padStart(2, "0")}`;

    const searchQuery = `after:${afterStr} (subject:order OR subject:receipt OR subject:payment OR subject:invoice OR subject:transaction OR subject:delivered OR from:swiggy OR from:zomato OR from:amazon OR from:flipkart OR from:uber OR from:ola OR from:netflix OR from:spotify OR from:phonepe OR from:paytm OR from:gpay)`;

    const listResponse = await gmail.users.messages.list({
      userId: "me",
      q: searchQuery,
      maxResults: 50
    });

    const messages = listResponse.data.messages || [];
    const parsedExpenses = [];

    for (const msg of messages) {
      const detail = await gmail.users.messages.get({
        userId: "me",
        id: msg.id,
        format: "metadata",
        metadataHeaders: ["From", "Subject", "Date"]
      });

      const headers = detail.data.payload.headers;
      const from = headers.find(h => h.name === "From")?.value || "";
      const subject = headers.find(h => h.name === "Subject")?.value || "";
      const date = headers.find(h => h.name === "Date")?.value || "";
      const snippet = detail.data.snippet || "";

      const parsed = parseReceipt(from, subject, snippet, date);
      if (parsed) {
        parsed.gmailMessageId = msg.id;
        parsedExpenses.push(parsed);
      }
    }

    // Deduplicate by gmailMessageId
    const unique = [];
    const seen = new Set();
    for (const exp of parsedExpenses) {
      if (!seen.has(exp.gmailMessageId)) {
        seen.add(exp.gmailMessageId);
        unique.push(exp);
      }
    }

    return response(200, {
      message: `Found ${unique.length} expenses from ${messages.length} emails`,
      expenses: unique,
      totalEmails: messages.length
    });
  } catch (err) {
    if (err.code === 401 || err.message?.includes("invalid_grant")) {
      return response(401, { message: "Gmail token expired. Please reconnect Gmail." });
    }
    return response(500, { message: "Failed to import from Gmail" });
  }
};
