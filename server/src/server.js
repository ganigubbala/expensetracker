import "dotenv/config.js";
import express from "express";
import cors from "cors";
import { handler as authHandler } from "./auth.js";
import { handler as catalogHandler } from "./catalog.js";
import { handler as expensesHandler } from "./expenses.js";
import { handler as budgetsHandler } from "./budgets.js";
import { handler as userHandler } from "./user.js";
import { handler as aiParserHandler } from "./aiParser.js";
import { handler as gmailHandler } from "./gmail.js";

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Middleware for logging
app.use((req, res, next) => {
  next();
});

// Helper to convert Express request/response to Lambda event format
const createLambdaEvent = (req) => {
  return {
    path: req.path,
    rawPath: req.path,
    httpMethod: req.method,
    headers: req.headers,
    requestContext: {
      http: {
        method: req.method
      }
    },
    queryStringParameters: req.query,
    body: req.body ? JSON.stringify(req.body) : null
  };
};

// Auth Routes
app.post("/auth/register", async (req, res) => {
  try {
    const event = createLambdaEvent(req);
    const result = await authHandler(event);
    res.status(result.statusCode).json(JSON.parse(result.body));
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

app.post("/auth/login", async (req, res) => {
  try {
    const event = createLambdaEvent(req);
    const result = await authHandler(event);
    res.status(result.statusCode).json(JSON.parse(result.body));
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

// Catalog Routes
app.get("/catalog", async (req, res) => {
  try {
    const event = createLambdaEvent(req);
    const result = await catalogHandler(event);
    res.status(result.statusCode).json(JSON.parse(result.body));
  }
    catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

app.post("/addCatalog", async (req, res) => {
  try {
    const event = createLambdaEvent(req);
    const result = await catalogHandler(event);
    res.status(result.statusCode).json(JSON.parse(result.body));
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

app.put("/updateCatalog", async (req, res) => {
  try {
    const event = createLambdaEvent(req);
    const result = await catalogHandler(event);
    res.status(result.statusCode).json(JSON.parse(result.body));
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

app.delete("/deleteCatalog", async (req, res) => {
  try {
    const event = createLambdaEvent(req);
    const result = await catalogHandler(event);
    res.status(result.statusCode).json(JSON.parse(result.body));
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

// Expenses Routes
app.post("/getExpenses", async (req, res) => {
  try {
    const event = createLambdaEvent(req);
    const result = await expensesHandler(event);
    res.status(result.statusCode).json(JSON.parse(result.body));
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

app.post("/expenses", async (req, res) => {
  try {
    const event = createLambdaEvent(req);
    const result = await expensesHandler(event);
    res.status(result.statusCode).json(JSON.parse(result.body));
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

app.put("/expenses", async (req, res) => {
  try {
    const event = createLambdaEvent(req);
    const result = await expensesHandler(event);
    res.status(result.statusCode).json(JSON.parse(result.body));
  } catch (err) {

    res.status(500).json({ message: "Internal server error" });
  }
});

app.delete("/expenses", async (req, res) => {
  try {
    const event = createLambdaEvent(req);
    const result = await expensesHandler(event);
    res.status(result.statusCode).json(JSON.parse(result.body));
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

// Budgets Routes
app.post("/getBudget", async (req, res) => {
  try {
    const event = createLambdaEvent(req);
    const result = await budgetsHandler(event);
    res.status(result.statusCode).json(JSON.parse(result.body));
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

app.post("/createBudget", async (req, res) => {
  try {
    const event = createLambdaEvent(req);
    const result = await budgetsHandler(event);
    res.status(result.statusCode).json(JSON.parse(result.body));
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

app.put("/updateBudget", async (req, res) => {
  try {
    const event = createLambdaEvent(req);
    const result = await budgetsHandler(event);
    res.status(result.statusCode).json(JSON.parse(result.body));
  } catch (err) {

    res.status(500).json({ message: "Internal server error" });
  }
});

app.delete("/deleteBudget", async (req, res) => {
  try {
    const event = createLambdaEvent(req);
    const result = await budgetsHandler(event);
    res.status(result.statusCode).json(JSON.parse(result.body));
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

// User Routes
app.get("/user/profile", async (req, res) => {
  try {
    const event = createLambdaEvent(req);
    const result = await userHandler(event);
    res.status(result.statusCode).json(JSON.parse(result.body));
  } catch (err) {
    res.status(401).json({ message: err.message });
  }
});

app.post("/user/changePassword", async (req, res) => {
  try {
    const event = createLambdaEvent(req);
    const result = await userHandler(event);
    res.status(result.statusCode).json(JSON.parse(result.body));
  } catch (err) {
    res.status(401).json({ message: err.message });
  }
});

app.post("/ai/parse-expense", async (req, res) => {
  try {    
    const event = createLambdaEvent(req);
    const result = await aiParserHandler(event);
    res.status(result.statusCode).json(JSON.parse(result.body));
  } catch (err) {
    res.status(500).json({ message: "AI parsing failed" });
  }
});

// Gmail Routes
app.get("/gmail/auth-url", async (req, res) => {
  try {
    const event = createLambdaEvent(req);
    const result = await gmailHandler(event);
    res.status(result.statusCode).json(JSON.parse(result.body));
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});

app.get("/gmail/callback", async (req, res) => {
  try {
    const event = createLambdaEvent(req);
    const result = await gmailHandler(event);
    const body = JSON.parse(result.body);
    if (result.statusCode === 200) {
      // Redirect back to client with tokens
      const params = new URLSearchParams({
        access_token: body.tokens.access_token,
        refresh_token: body.tokens.refresh_token || "",
        expiry_date: body.tokens.expiry_date || ""
      });
      res.redirect(`http://localhost:3000/home?gmail_connected=true&${params.toString()}`);
    } else {
      res.status(result.statusCode).json(body);
    }
  } catch (err) {
    res.status(500).json({ message: "Gmail callback failed" });
  }
});

app.post("/gmail/import", async (req, res) => {
  try {
    const event = createLambdaEvent(req);
    const result = await gmailHandler(event);
    res.status(result.statusCode).json(JSON.parse(result.body));
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
});


// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Start server
app.listen(PORT, () => {
  console.log(`Express server running on http://localhost:${PORT}`);
  console.log(`CORS enabled for all origins`);
});
