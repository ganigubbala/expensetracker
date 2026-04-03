import Database from "better-sqlite3";
import { fileURLToPath } from "url";
import path from "path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, "..", "expense_tracker.db");

const db = new Database(DB_PATH);

// Enable WAL mode for better performance
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    userId TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    passwordHash TEXT NOT NULL,
    firstName TEXT,
    lastName TEXT,
    gender TEXT,
    profilePic TEXT,
    createdAt TEXT,
    updatedAt TEXT
  );

  CREATE TABLE IF NOT EXISTS expenses (
    expenseId TEXT PRIMARY KEY,
    userId TEXT NOT NULL,
    expense REAL,
    income REAL,
    description TEXT,
    category TEXT,
    account TEXT,
    note TEXT,
    type TEXT DEFAULT 'expense',
    date TEXT,
    createdAt TEXT,
    updatedAt TEXT
  );

  CREATE TABLE IF NOT EXISTS catalog (
    PK TEXT NOT NULL,
    SK TEXT NOT NULL,
    label TEXT,
    PRIMARY KEY (PK, SK)
  );

  CREATE TABLE IF NOT EXISTS budgets (
    budgetId TEXT PRIMARY KEY,
    userId TEXT NOT NULL,
    "limit" REAL,
    category TEXT,
    date TEXT,
    createdAt TEXT,
    updatedAt TEXT
  );
`);

// Seed default catalog items if not present
const existingCatalog = db.prepare("SELECT COUNT(*) as count FROM catalog").get();
if (existingCatalog.count === 0) {
  const insertCatalog = db.prepare("INSERT OR IGNORE INTO catalog (PK, SK, label) VALUES (?, ?, ?)");
  const seedMany = db.transaction((items) => {
    for (const item of items) insertCatalog.run(item.pk, item.sk, item.label);
  });

  seedMany([
    // Categories
    { pk: "CATEGORY", sk: "food", label: "Food" },
    { pk: "CATEGORY", sk: "transport", label: "Transport" },
    { pk: "CATEGORY", sk: "shopping", label: "Shopping" },
    { pk: "CATEGORY", sk: "bills", label: "Bills" },
    { pk: "CATEGORY", sk: "entertainment", label: "Entertainment" },
    { pk: "CATEGORY", sk: "health", label: "Health" },
    { pk: "CATEGORY", sk: "salary", label: "Salary" },
    { pk: "CATEGORY", sk: "other", label: "Other" },
    // Accounts
    { pk: "ACCOUNT", sk: "cash", label: "Cash" },
    { pk: "ACCOUNT", sk: "bank", label: "Bank" },
    { pk: "ACCOUNT", sk: "credit_card", label: "Credit Card" },
    { pk: "ACCOUNT", sk: "upi", label: "UPI" },
  ]);
}

export default db;
