import {
    handleCreateExpense, handleGetExpenses, handleUpdateExpense, handleDeleteExpense
} from "./service/expenses.service.js";
import { getToken, response, verifyToken } from "./utils.js";

export const handler = async (event) => {
    try {
        const token = getToken(event);
        const decoded = verifyToken(token);
        const method = event.requestContext?.http?.method || event.httpMethod || "";
        const path = event.rawPath || event.path || "";

        if (method === "POST" && path.includes("/getExpenses")) {
            return handleGetExpenses(event, decoded);
        } else if (method === "POST") {
            return handleCreateExpense(event, decoded);
        } else if (method === "PUT") {
            return handleUpdateExpense(event, decoded);
        } else if (method === "DELETE") {
            return handleDeleteExpense(event, decoded);
        } else {
            return response(405, { message: "Method not allowed" });
        }
    } catch (err) {
        if (err.message === "Invalid or expired token") {
            return response(401, { message: "Invalid or expired token" });
        }
        if (err.message === "Missing authentication token") {
            return response(401, { message: "Missing authentication token" });
        }
        return response(500, { message: "Internal server error" });
    }
};
