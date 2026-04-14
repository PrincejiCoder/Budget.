# 💰 Budget Tracker Web App – Product Spec (MVP)
## Name : 
Budget.

## 1. 🎯 Goal

Build a clean, fast, and intuitive web-based expense tracker that allows users to:

* Track income & expenses
* Categorize spending
* View insights (monthly, category-wise)
* Manage personal budgets

⚠️ AI features are NOT part of MVP (add later).

---

## 2. 👤 Target User

* Students / young professionals
* People who want simple budgeting (not complex finance tools)
* Users tired of cluttered apps

---

## 3. 🧱 Core Features (MVP)

### 3.1 Authentication

* Signup (email + password) {super_base}
* Login
* Logout
* JWT-based session

---

### 3.2 Dashboard (Home Page)

**Purpose:** Quick overview of finances

#### UI Components:

* Total Balance
* Monthly Spending
* Monthly Income
* Recent Transactions (last 5–10)

#### Optional:

* Simple chart (spending trend)

---

### 3.3 Add Transaction

#### Fields:

* Amount (required)
* Type: Income / Expense
* Category (dropdown)
* Date
* Note at bottom to add extra info 
* + add field buttion were we type the income or expence info so we can add fields like Upi id : 1233@axis or ref if : 12433 up to user what he wants to add 

#### UX:

* Floating “+ Add” button
* Modal form (fast entry)

---

### 3.4 Transactions Page

#### Features:

* List all transactions
* Filters:

  * Date range
  * Category
  * Type (income/expense)
* Sort (latest first)

#### Actions:

* Edit transaction
* Delete transaction

---

### 3.5 Categories

#### Default Categories:

* Food
* Transport
* Shopping
* Bills
* Entertainment
* Other

#### Features:

* Add custom category
* Delete category

---

### 3.6 Budgeting

#### Features:

* Set monthly budget (overall)
* Optional: per-category budget

#### UI:

* Progress bar:

  * “₹8,000 / ₹10,000 used”

---

### 3.7 Insights Page

#### Charts:

* Category-wise spending (pie chart)
* Monthly trend (line/bar)

#### Metrics:

* Top category
* Highest expense
* Average daily spending

---

## 4. 🧭 Navigation Structure

* Dashboard
* Transactions
* Budgets
* Insights
* Profile

---

## 5. 🎨 UI/UX Guidelines

### Design Style:

* Clean, minimal (NOT cluttered)
* Mobile-first
* Fast interactions

### Key UX Principles:

* Add transaction in < 5 seconds
* No unnecessary fields
* Clear visual hierarchy

### Components:

* Cards (for stats)
* Tables (for transactions)
* Modals (for forms)
* Charts (simple)

---

## 6. 🗄️ Data Model (Simplified)

### User

* id
* email
* password
* created_at

### Transaction

* id
* user_id
* amount
* type (income/expense)
* category
* note
* date
* created_at

### Category

* id
* user_id (nullable for default)
* name

### Budget

* id
* user_id
* amount
* category (optional)
* month

---

## 7. 🔌 API Endpoints

### Auth

* POST /api/auth/signup
* POST /api/auth/login

### Transactions

* GET /api/transactions
* POST /api/transactions
* PUT /api/transactions/
* DELETE /api/transactions/

### Categories

* GET /api/categories
* POST /api/categories

### Budget

* GET /api/budget
* POST /api/budget

---

## 8. ⚙️ Tech Stack

### Frontend

* Next.js (App Router)
* Tailwind CSS

### Backend

* Next.js API routes

### Database

* SQLite (dev)
* PostgreSQL (prod)

### ORM

* Prisma

### Auth

* superbase
---

## 9. 🚀 MVP Scope (Strict)

### MUST HAVE:

* Auth (superbase)
* Add/view transactions
* Categories
* Basic dashboard

### NICE TO HAVE:

* Budget tracking
* Charts

### NOT INCLUDED(DOnt include it write now Phase 2+):

* AI
* OCR
* SMS parsing
* RAG

---

## 10. 📈 Future Scope (Phase 2+)

* Natural language input
* SMS parsing
* Image OCR
* AI insights
* Learning system

---

## 11. 🧪 Success Criteria

* User can:

  * Sign up
  * Add expense in <5 sec
  * See monthly spending clearly

---

## 12. ⚠️ Risks

* Overcomplicating UI
* Too many features early

---

# ✅ Final Note

Focus on:
👉 Speed + simplicity + clean UI

AI will only be useful if this base is solid.
