<div align="center">

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&size=32&duration=2800&pause=2000&color=F7931E&center=true&vCenter=true&width=700&lines=Expense+Tracker+%F0%9F%92%B0;Smart+Money+Management+with+AI" alt="Expense Tracker" />

<br/>

**A full-stack expense tracking application with AI-powered natural language parsing, budget planning, and real-time analytics — built with React, Redux, Express, and SQLite.**

<br/>

[![Node](https://img.shields.io/badge/Node.js-20.x-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![SQLite](https://img.shields.io/badge/SQLite-3-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://www.sqlite.org)
[![Redux](https://img.shields.io/badge/Redux-5.x-764ABC?style=for-the-badge&logo=redux&logoColor=white)](https://redux.js.org)
[![Ant Design](https://img.shields.io/badge/Ant%20Design-5.x-0170FE?style=for-the-badge&logo=antdesign&logoColor=white)](https://ant.design)
[![Recharts](https://img.shields.io/badge/Recharts-3.x-22C55E?style=for-the-badge&logo=chart.js&logoColor=white)](https://recharts.org)

<br/>

[**Quick Start**](#-quick-start) · [**Features**](#-feature-overview) · [**Architecture**](#-architecture) · [**API Reference**](#-api-reference)

</div>

---

## 📸 Screenshots

### 💰 Dashboard — Expenses + Budget at a glance
> The main dashboard splits into two panes: the left shows your expense tracking with income/expense totals, an interactive Income vs Expenses donut chart, and date-grouped transaction tables. The right pane displays your budget planner with per-category donut charts showing spent vs remaining.

<div align="center">
  <img src="assets/dashboard.png" alt="Dashboard View" width="90%" />
  <br/><br/>
  <img src="assets/dashboard1.png" alt="Dashboard Detailed View" width="90%" />
</div>

---

### 🤖 AI Chat Assistant — Talk to log your expenses
> Just describe your expense in plain English: *"spent ₹500 on groceries yesterday"*. The AI extracts the amount, category, date, and description — then auto-fills the expense form. No manual searching or typing required.

<div align="center">
  <img src="assets/aivoicehelper.png" alt="AI Chat Assistant" width="90%" />
</div>

---

### 📊 Budget Planner — Per-category budgets with visual tracking
> Set monthly budgets per category. Each budget card shows a donut pie chart of spent vs remaining with color-coded indicators. Overspent categories turn red automatically.

<div align="center">
  <img src="assets/monthlyexpenses.png" alt="Monthly Expenses & Budget Planner" width="90%" />
</div>

---

### 🌙 Uber Dark Theme — Full black UI across the entire app
> The entire application uses an Uber-inspired dark theme — pure black backgrounds, subtle borders, and high-contrast text. Every component from login to modals is dark-themed.

---

### 📧 Gmail Receipt Import — Auto-detect expenses from your inbox
> Connect your Gmail account with one click. The app scans your inbox for order confirmations and payment receipts from Swiggy, Zomato, Amazon, Flipkart, Uber, Ola, Netflix, Spotify, PhonePe, Google Pay, Paytm, and more. It extracts amounts, dates, and categories automatically — then shows you a review table where you can edit categories and bulk-save to your expenses.

**Supported services:** Swiggy · Zomato · Amazon · Flipkart · Myntra · Uber · Ola · Netflix · Spotify · PhonePe · Google Pay · Paytm · Airtel · Jio · Electricity bills

<div align="center">
  <img src="assets/gmailfeauter.png" alt="Gmail Receipt Import" width="90%" />
</div>

---

## 🧠 What makes this different

Most expense trackers make you fill out forms for every transaction. This app works differently — you can **talk to it**.

```
You:  "spent 500 on uber yesterday"
AI:   ✓ Parsed → Amount: ₹500 | Category: Transport | Date: Yesterday
      → Auto-fills the expense form, ready to save in one click
```

The AI reads your message, extracts every detail — amount, category, date, description — and pre-fills the expense form. **One message, zero manual input.**

---

## ✨ Feature Overview

| Feature | What it does |
|---|---|
| 🤖 **AI Chat Assistant** | Natural language parsing — describe expenses in plain text and AI auto-fills the form |
| 💰 **Expense Tracking** | Full CRUD for income & expenses with category, account, date, and notes |
| 📊 **Income vs Expenses Chart** | Large donut pie chart showing income vs expense breakdown with percentages |
| 📋 **Budget Planner** | Set monthly budgets per category with visual spent-vs-remaining donut charts |
| 📅 **Monthly Filtering** | Filter all expenses and budgets by month using a date picker |
| 🏷️ **Category & Account Catalog** | Customizable categories (Food, Transport, Bills, etc.) and accounts (Cash, UPI, Card) |
| 🌙 **Uber Dark Theme** | Full black theme across every component — login, dashboard, modals, tables |
| 🔐 **JWT Authentication** | Secure login/register with bcrypt password hashing and JWT tokens |
| 👤 **User Profiles** | Profile management with avatar, name, gender, and email |
| 🔑 **Change Password** | In-app password change from settings dropdown |
| 📱 **Responsive Design** | Works on desktop and mobile — sidebar collapses to offcanvas on small screens |
| ⚡ **Real-time Totals** | Income, expenses, and net amount update instantly after every CRUD operation |
| 📧 **Gmail Receipt Import** | Connect Gmail → auto-scan receipts from Swiggy, Zomato, Amazon, Flipkart, Uber, Netflix + 15 more → review & bulk-save expenses |

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     CLIENT (React 18)                        │
│                                                             │
│   Redux Store ──► Thunks ──► Axios ──► Express API          │
│       │               │                    │                │
│   Reducers:       Async CRUD          Bearer Token          │
│   • expenses      • fetch             (sessionStorage)      │
│   • budgets       • create                                  │
│   • catalog       • update                                  │
│   • user          • delete                                  │
│   • darkMode                                                │
│   • voiceInput                                              │
│                                                             │
│   UI: Ant Design + React Bootstrap + Recharts               │
└────────────────────────────┬────────────────────────────────┘
                             │ HTTP (port 3000 → 3001)
┌────────────────────────────▼────────────────────────────────┐
│                   EXPRESS API (Node.js)                       │
│                                                             │
│   CORS ──► JSON Parser ──► JWT Verification                 │
│                                                             │
│   /auth/login        /expenses         /budgets             │
│   /auth/register     /getExpenses      /getBudget           │
│   /catalog           /updateExpense    /updateBudget        │
│   /addCatalog        /deleteExpense    /deleteBudget        │
│   /user              /aiParser                              │
│                          │                                  │
│               Rule-based NLP Engine                         │
│          (category detection, amount extraction,            │
│           date resolution — no external API needed)         │
└────────────────────────────┬────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────┐
│                     SQLite (better-sqlite3)                   │
│                                                             │
│   users    expenses    budgets    catalog                   │
│              │            │                                 │
│        Indexed by      Indexed by                           │
│      { userId, date } { userId, date }                      │
│                                                             │
│   ⚡ Zero-config, file-based, sub-ms queries                │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔐 Security Implementation

```js
// JWT token-based authentication
const token = jwt.sign(
  { sub: userId, email },
  process.env.JWT_SECRET,
  { expiresIn: "24h" }
);
```

```js
// Passwords hashed with bcrypt (10 rounds)
const passwordHash = await bcrypt.hash(password, 10);
const isValid = await bcrypt.compare(password, user.passwordHash);
```

| Layer | Tool | What it protects |
|---|---|---|
| Auth | JWT + Bearer tokens | Route protection, session management |
| Passwords | bcryptjs (10 rounds) | Rainbow table / brute force attacks |
| CORS | express cors middleware | Cross-origin request control |
| Input | Server-side validation | Required field enforcement |

---

## 🧩 How the AI Expense Parser works

```
User message: "spent 500 on uber yesterday"
                          │
               Sent to AI Parser Engine:
               1. extractAmount("spent 500 on uber yesterday")
                  → Regex matches: ₹500
               2. detectCategory("spent 500 on uber yesterday")
                  → Keyword "uber" → Transport
               3. resolveDate("spent 500 on uber yesterday")
                  → "yesterday" → 2026-04-02
                          │
               Returns structured data:
               {
                 amount: 500,
                 category: "Transport",
                 description: "spent on uber",
                 date: "2026-04-02"
               }
                          │
               Frontend auto-fills the
               CreateExpense form → user clicks Save
```

**Supported patterns:**
- Amounts: `₹500`, `Rs 500`, `500 rupees`, `$20`, plain `500`
- Dates: `yesterday`, `3 days ago`, `last Monday`, `2026-04-01`, `01/04/2026`
- Categories: Auto-detected from 80+ keywords across 8 categories

---

## 📊 API Reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/auth/register` | ❌ | Register new user |
| `POST` | `/auth/login` | ❌ | Login, returns JWT token |
| `POST` | `/getExpenses` | ✅ | Get expenses (with optional month filter) |
| `POST` | `/expenses` | ✅ | Create new expense/income |
| `PUT` | `/updateExpense` | ✅ | Update existing expense |
| `DELETE` | `/deleteExpense` | ✅ | Delete an expense |
| `POST` | `/getBudget` | ✅ | Get budgets for a month |
| `POST` | `/budgets` | ✅ | Create a budget |
| `PUT` | `/updateBudget` | ✅ | Update budget limit |
| `DELETE` | `/deleteBudget` | ✅ | Delete a budget |
| `GET` | `/catalog` | ✅ | Get categories & accounts |
| `POST` | `/addCatalog` | ✅ | Add catalog item |
| `PUT` | `/updateCatalog` | ✅ | Update catalog item |
| `DELETE` | `/deleteCatalog` | ✅ | Delete catalog item |
| `GET` | `/user` | ✅ | Get user profile |
| `PUT` | `/updateUser` | ✅ | Update user profile |
| `PUT` | `/changePassword` | ✅ | Change password |
| `POST` | `/aiParser` | ✅ | Parse natural language expense |
| `GET` | `/gmail/auth-url` | ❌ | Get Gmail OAuth URL |
| `GET` | `/gmail/callback` | ❌ | Gmail OAuth callback (redirects to client) |
| `POST` | `/gmail/import` | ✅ | Scan Gmail & return parsed expenses |

---

## ⚡ Quick Start

**Prerequisites:** Node.js 18+

```bash
# 1. Clone
git clone https://github.com/ganigubbala/expense-app.git
cd expense-app

# 2. Backend
cd server
npm install
cp .env.example .env
# → Edit .env: add JWT_SECRET, GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET
npm run dev
# ✅ Server → http://localhost:3001

# 3. Frontend (new terminal)
cd client
npm install
npm start
# ✅ App → http://localhost:3000
```

> **Note:** SQLite requires zero configuration — the database file is created automatically on first run. No MongoDB, no Atlas, no Docker.

### 📧 Gmail Import Setup (Optional)

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project (or use existing)
3. Enable **Gmail API** under APIs & Services
4. Create **OAuth 2.0 credentials** (Web Application type)
5. Add authorized redirect URI: `http://localhost:3001/gmail/callback`
6. Copy Client ID and Client Secret to your server `.env`:

```env
GMAIL_CLIENT_ID=your-client-id.apps.googleusercontent.com
GMAIL_CLIENT_SECRET=your-client-secret
GMAIL_REDIRECT_URI=http://localhost:3001/gmail/callback
```

7. In the sidebar menu, click **Gmail Import** → **Connect Gmail** → authorize → scan emails!

---

## 📁 Project Structure

```
expense-app/
│
├── client/                          # React 18 Frontend
│   ├── public/
│   └── src/
│       ├── Components/
│       │   ├── Dashboard/           # Combined expenses + budget view
│       │   ├── Expenses/            # Expense tracking + pie chart
│       │   ├── Budget/              # Budget planner + per-category charts
│       │   ├── CreateExpense/       # Create/edit expense form
│       │   ├── Header/              # Top navigation bar
│       │   ├── Home/                # Main layout with sidebar
│       │   ├── Layout/              # App shell
│       │   ├── Login/               # Login page
│       │   ├── LoginSignUpForm/     # Auth forms
│       │   ├── Offcanvas/           # Mobile sidebar
│       │   ├── ChatAssistContent/   # AI chat assistant
│       │   ├── Profile/             # User profile
│       │   ├── Settings/            # Settings dropdown
│       │   ├── Statistics/          # Statistics view
│       │   └── ChangePassword/      # Password change modal
│       ├── Redux/
│       │   ├── Action/              # Thunks + action creators
│       │   ├── Reducer/             # State reducers
│       │   └── store.js             # Redux store config
│       ├── helpers/                 # Utility functions
│       └── VoiceInput/              # Voice input component
│
└── server/                          # Express + SQLite Backend
    ├── src/
    │   ├── server.js                # Express app + route wiring
    │   ├── auth.js                  # Auth handler
    │   ├── expenses.js              # Expenses handler
    │   ├── budgets.js               # Budgets handler
    │   ├── catalog.js               # Catalog handler
    │   ├── user.js                  # User handler
    │   ├── aiParser.js              # NLP expense parser
    │   ├── utils.js                 # JWT verify, response helper
    │   ├── db.js                    # SQLite connection
    │   └── service/
    │       ├── auth.service.js      # Register + login logic
    │       ├── expenses.service.js  # CRUD expenses
    │       ├── budgets.service.js   # CRUD budgets
    │       ├── catalog.service.js   # CRUD catalog
    │       └── user.service.js      # Profile + password
    ├── seed.js                      # Seed categories & accounts
    └── template.yml                 # AWS SAM template
```

---

## 🛠 Tech Stack

**Frontend** — React 18, Redux + Thunks, Ant Design 5, React Bootstrap, Recharts, Day.js, Axios, React Router v6

**Backend** — Node.js, Express, SQLite (better-sqlite3), JWT, bcryptjs, UUID

**AI** — Rule-based NLP engine (category detection from 80+ keywords, regex amount extraction, natural date resolution)

**Infra** — AWS SAM compatible (Lambda + API Gateway), local Express dev server

---

## 📈 What I'd add next

- [ ] Push notifications for budget overspend alerts
## 📈 Roadmap — What's coming next

### 🔥 High Impact — Game Changers

| Feature | Description |
|---|---|
| 📧 **Gmail Receipt Auto-Import** | Connect Gmail API → scan order confirmations from Amazon, Swiggy, Zomato, Flipkart, Myntra → auto-extract amount, category, date → log expenses with zero typing |
| 📱 **UPI/SMS Transaction Parsing** | Read SMS notifications from GPay, PhonePe, Paytm, bank alerts → auto-log every UPI transaction in real-time |
| 🏦 **Bank Statement Import** | Upload CSV/PDF bank statements → AI parses and categorizes every transaction → bulk import months of expenses in seconds |
| 🧾 **Receipt OCR Scanning** | Photograph any receipt → Tesseract/Google Vision extracts store name, items, total, date → auto-logged |
| 🤖 **AI Financial Advisor** | Gemini-powered insights: *"You spent 40% more on food this month. Here's how to save ₹3,000 next month."* Personalized tips based on spending patterns |

### 📊 Analytics & Intelligence

| Feature | Description |
|---|---|
| 📈 **Spending Predictions** | ML model predicts your month-end total based on current pace — warns if you'll exceed budget |
| 🔄 **Recurring Expense Detection** | AI detects patterns: *"You spend ₹499 on Netflix every month — want to mark this as recurring?"* |
| 📉 **Category Trend Analysis** | Month-over-month comparison charts — see which categories are trending up/down |
| 🏆 **Savings Score** | A score (0–100) based on your income-to-expense ratio, budget adherence, and spending consistency |

### 💡 Productivity Features

| Feature | Description |
|---|---|
| 👥 **Split Expenses** | Split bills with friends like Splitwise — track who owes what, send reminders |
| 👨‍👩‍👧‍👦 **Family/Group Budgets** | Shared household expense tracking — partner or family can log to the same budget |
| 🔔 **Subscription Tracker** | Track active subscriptions (Netflix, Spotify, AWS, gym) — alert 3 days before renewal |
| 🎯 **Financial Goals** | Set savings goals (vacation, emergency fund, new phone) with visual progress bars |
| 📄 **Monthly PDF Report** | One-click export — category breakdown, top expenses, budget adherence, charts |
| 🧾 **Tax Report Generator** | Category-wise annual report for tax deductions (80C, HRA, medical) — ready for CA |

### 🚀 Platform & Integrations

| Feature | Description |
|---|---|
| 🤖 **Telegram/WhatsApp Bot** | Send *"₹200 lunch"* on Telegram → expense auto-logged via bot |
| 🗣️ **Voice Commands** | *"Hey, log 500 for groceries"* — speech-to-expense using Web Speech API (already have the component!) |
| 📍 **Geolocation Auto-Category** | Detect you're at a restaurant → auto-suggest Food. At a petrol pump → Transport |
| 💱 **Multi-Currency + Live Forex** | Log expenses in any currency — real-time conversion via exchange rate API |
| 🏅 **Gamification** | Daily logging streaks, savings badges, monthly challenges — make saving fun |
| 📱 **React Native Mobile App** | Native iOS/Android app with push notifications for budget alerts |
| 🔗 **Account Aggregator (India)** | Connect directly to bank accounts via AA framework — real-time transaction sync |

---

<div align="center">

**Built with ❤️ by Gani Gubbala**

If this project helped you, drop a ⭐ — it means a lot!

</div>
