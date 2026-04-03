import { handleGetAuthUrl, handleGmailCallback, handleImportReceipts } from "./service/gmail.service.js";
import { getToken, response, verifyToken } from "./utils.js";

export const handler = async (event) => {
  try {
    const method = event.requestContext?.http?.method || event.httpMethod || "";
    const path = event.rawPath || event.path || "";

    // Auth URL doesn't need JWT (user hasn't connected yet)
    if (method === "GET" && path.includes("/gmail/auth-url")) {
      return handleGetAuthUrl();
    }

    // Callback from Google OAuth also doesn't need JWT
    if (method === "GET" && path.includes("/gmail/callback")) {
      return handleGmailCallback(event);
    }

    // Import requires authentication
    const token = getToken(event);
    const decoded = verifyToken(token);

    if (method === "POST" && path.includes("/gmail/import")) {
      return handleImportReceipts(event, decoded);
    }

    return response(405, { message: "Method not allowed" });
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
