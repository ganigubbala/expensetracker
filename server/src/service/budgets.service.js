import db from "../db.js";
import { response } from "../utils.js";
import { v4 as uuidv4 } from "uuid";
import { handleGetCatalog } from "./catalog.service.js";

export const handleGetBudgets = async (event, decoded) => {
  try {
    const body = event.body ? JSON.parse(event.body) : {};
    const { filterByMonth } = body;

    if (!filterByMonth) {
      return response(400, { message: "filterByMonth is required (format: YYYY-MM)" });
    }

    const budgets = db.prepare(
      `SELECT * FROM budgets WHERE userId = ? AND date LIKE ?`
    ).all(decoded.sub, `${filterByMonth}%`);

    const expenses = db.prepare(
      "SELECT * FROM expenses WHERE userId = ?"
    ).all(decoded.sub);

    let catalogData = await handleGetCatalog(["CATEGORY"]);
    const catalog = JSON.parse(catalogData.body).catalog;

    const budgetsWithSpent = budgets.map((budget) => {
      const categoryOptions = catalog["CATEGORY"] || [];
      const categoryItem = categoryOptions.find((item) => item.value === budget.category);
      const labelName = categoryItem ? categoryItem.label : budget.category;

      const budgetExpenses = expenses.filter(
        (exp) => exp.category === budget.category && exp.expense !== null
      );
      const spent = budgetExpenses.reduce((total, exp) => total + (exp.expense || 0), 0);

      return {
        ...budget,
        label: labelName,
        spent
      };
    });

    const sorted = budgetsWithSpent.sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    return response(200, {
      message: "Budgets retrieved successfully",
      budgets: sorted
    });
  } catch (err) {
    return response(500, { message: "Internal server error" });
  }
};

export const handleCreateBudget = async (event, decoded) => {
  try {
    const { limit, category, date } = JSON.parse(event.body || "{}");

    if (!limit || !category || !date) {
      return response(400, { message: "Limit, category, and date are required" });
    }

    const budgetId = `BUDGET#${uuidv4()}`;

    db.prepare(`
      INSERT INTO budgets (budgetId, userId, "limit", category, date, createdAt)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(budgetId, decoded.sub, limit, category, date, new Date().toISOString());

    return response(201, {
      message: "Budget created successfully",
      budgetId
    });
  } catch (err) {
    return response(500, { message: "Internal server error" });
  }
};

export const handleUpdateBudget = async (event, decoded) => {
  try {
    const body = JSON.parse(event.body || "{}");
    const { budgetId, limit, category, date } = body;
    const userId = decoded?.sub;

    if (!budgetId) return response(400, { message: "Budget ID is required" });
    if (!userId) return response(400, { message: "User ID is required" });

    const setClauses = ["updatedAt = ?"];
    const values = [new Date().toISOString()];

    if (limit !== undefined) { setClauses.push('"limit" = ?'); values.push(limit); }
    if (category !== undefined) { setClauses.push("category = ?"); values.push(category); }
    if (date !== undefined) { setClauses.push("date = ?"); values.push(date); }

    values.push(budgetId);

    db.prepare(
      `UPDATE budgets SET ${setClauses.join(", ")} WHERE budgetId = ?`
    ).run(...values);

    return response(200, { message: "Budget updated successfully" });
  } catch (err) {
    return response(500, { message: "Internal server error" });
  }
};

export const handleDeleteBudget = async (event, decoded) => {
  try {
    const body = JSON.parse(event.body || "{}");
    const { budgetId } = body;
    const userId = decoded?.sub;

    if (!budgetId) return response(400, { message: "Budget ID is required" });
    if (!userId) return response(400, { message: "User ID is required" });

    db.prepare("DELETE FROM budgets WHERE budgetId = ?").run(budgetId);

    return response(200, { message: "Budget deleted successfully" });
  } catch (err) {
    return response(500, { message: "Internal server error" });
  }
};
