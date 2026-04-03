import db from "../db.js";
import { response } from "../utils.js";
import { v4 as uuidv4 } from "uuid";
import { handleGetCatalog } from "./catalog.service.js";

export const handleGetExpenses = async (event, decoded) => {
  try {
    const body = event.body ? JSON.parse(event.body) : {};
    const { filterByMonth } = body;

    let query = "SELECT * FROM expenses WHERE userId = ?";
    const params = [decoded.sub];

    if (filterByMonth) {
      query += " AND date LIKE ?";
      params.push(`${filterByMonth}%`);
    }

    query += " ORDER BY date DESC";

    const items = db.prepare(query).all(...params);

    // Get catalog for label mapping
    let catalogData = await handleGetCatalog(["CATEGORY", "ACCOUNT"]);
    const catalog = JSON.parse(catalogData.body).catalog;

    const mappedExpenses = items.map((each) => {
      const categoryOptions = catalog["CATEGORY"] || [];
      const accountOptions = catalog["ACCOUNT"] || [];
      const categoryItem = categoryOptions.find((item) => item.value === each.category);
      const accountItem = accountOptions.find((item) => item.value === each.account);
      return {
        ...each,
        category: categoryItem ? categoryItem.label : each.category,
        account: accountItem ? accountItem.label : each.account
      };
    });

    return response(200, {
      message: "Expenses retrieved successfully, Yeahhhh!",
      expenses: mappedExpenses
    });
  } catch (err) {
    return response(500, { message: "Internal server error" });
  }
};

export const handleCreateExpense = async (event, decoded) => {
  try {
    let { amount, description, category, date, account, note, type } = JSON.parse(event.body || "{}");

    if (!type) type = "expense";

    if (!amount || !date || !account || !category) {
      return response(400, { message: "Amount, date, account and category are required" });
    }

    const expenseId = `EXP#${uuidv4()}`;

    db.prepare(`
      INSERT INTO expenses (expenseId, userId, expense, income, description, category, account, note, type, date, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      expenseId,
      decoded.sub,
      type === "expense" ? amount : null,
      type === "income" ? amount : null,
      description || null,
      category || "Other",
      account,
      note || null,
      type || "expense",
      date || new Date().toISOString(),
      new Date().toISOString()
    );

    return response(201, {
      message: "Expense created successfully",
      expenseId
    });
  } catch (err) {
    return response(500, { message: "Internal server error" });
  }
};

export const handleUpdateExpense = async (event, decoded) => {
  try {
    const body = JSON.parse(event.body || "{}");
    const { expenseId, amount, description, category, date, account, note, type } = body;
    const userId = decoded?.sub;

    if (!expenseId) return response(400, { message: "Expense ID is required" });
    if (!userId) return response(400, { message: "User ID is required" });

    const setClauses = ["updatedAt = ?"];
    const values = [new Date().toISOString()];

    if (amount !== undefined) {
      if (type === "income") {
        setClauses.push("income = ?", "expense = NULL");
        values.push(amount);
      } else {
        setClauses.push("expense = ?", "income = NULL");
        values.push(amount);
      }
    }
    if (description !== undefined) { setClauses.push("description = ?"); values.push(description); }
    if (category !== undefined) { setClauses.push("category = ?"); values.push(category); }
    if (account !== undefined) { setClauses.push("account = ?"); values.push(account); }
    if (note !== undefined) { setClauses.push("note = ?"); values.push(note); }
    if (date !== undefined) { setClauses.push("date = ?"); values.push(date); }
    if (type !== undefined) { setClauses.push("type = ?"); values.push(type); }

    values.push(expenseId);

    db.prepare(
      `UPDATE expenses SET ${setClauses.join(", ")} WHERE expenseId = ?`
    ).run(...values);

    return response(200, { message: "Expense updated successfully" });
  } catch (err) {
    return response(500, { message: "Internal server error" });
  }
};

export const handleDeleteExpense = async (event, decoded) => {
  try {
    const body = JSON.parse(event.body || "{}");
    const { expenseId } = body;
    const userId = decoded?.sub;

    if (!expenseId) return response(400, { message: "Expense ID is required" });
    if (!userId) return response(400, { message: "User ID is required" });

    db.prepare("DELETE FROM expenses WHERE expenseId = ?").run(expenseId);

    return response(200, { message: "Expense deleted successfully" });
  } catch (err) {
    return response(500, { message: "Internal server error" });
  }
};
