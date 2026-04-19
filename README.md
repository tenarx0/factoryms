# نظام إدارة المصنع — Factory Management System

A production-grade offline-first web application built with React for managing the full operational lifecycle of a pleated fabric factory. The system centralizes customer accounts, financial transactions, raw material inventory, and worker balances into a single local platform that works entirely without an internet connection.

Built for **مصنع نسيج الذهب (Golden Fabric Factory)** — a fabric manufacturing company that needed a structured, secure, and professional management system to replace manual paper-based bookkeeping.

---

## Features

### Access control
- PIN-based authentication with configurable PIN via Settings
- Default PIN: `1234`
- All data is stored locally — nothing leaves the device

### Dashboard — Customer management
- Animated stats: total sales, collected payments, net balance
- Searchable customer list with live balance indicators
- Privacy mode — hide all amounts with one tap
- Add, edit, and delete customers
- Export full customer list to Excel

### Customer ledger
- Full transaction history with running balance
- Filter by type (invoice / payment) and date range
- Add invoices and payments via a dedicated calculator
- Arabic voice input for amount entry (Web Speech API)
- Generate and print professional PDF account statements
- Inline delete per transaction with confirmation

### Expenses
- Add expenses with category, amount, date, and note
- Categories: raw materials, utilities, maintenance, transport, salaries, other
- Filter by category and date range
- Monthly breakdown stats
- Export to Excel

### Inventory
- Material cards with real-time stock levels
- Add stock (in) and issue stock (out) with movement history
- Low-stock alerts with configurable minimum threshold
- Delete materials and all their movements
- Last 3 movements visible per card

### Workers
- Worker list with current balance per worker
- Add with position, phone, and base salary
- Export to Excel

### Worker ledger
- Record salaries, bonuses, advances, and deductions
- Full transaction log with running balance
- Filter by type and date range
- Inline delete per transaction

### Settings
- Update business name and owner name
- Change currency (EGP, SAR, AED, USD, EUR)
- Change PIN with current PIN verification
- Selective data clearing with confirmation

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | React 18 |
| Build tool | Vite |
| Styling | Tailwind CSS + Cairo font (Arabic) |
| Icons | Lucide React |
| Storage | IndexedDB (via native browser API) |
| PDF export | Styled print window (native RTL Arabic) |
| Excel export | SheetJS (xlsx) |
| Voice input | Web Speech API (ar-EG) |
| State | React Context + hooks |

---

## Getting Started

### Prerequisites
- Node.js 18 or higher
- npm

### Setup

```bash
cd factoryms
npm install
npm run dev
```

Then open `http://localhost:5173` in your browser.

The default PIN is **1234**. You can change it from the Settings screen.

### Build for production

```bash
npm run build
```

Output in `dist/` — deploy to any static host or serve locally.

---

## Project Structure

```
factoryms/
├── index.html                        # RTL Arabic HTML shell
├── package.json
├── vite.config.js
├── tailwind.config.js
└── src/
    ├── App.jsx                        # Root — auth gate
    ├── main.jsx
    ├── index.css                      # Global dark RTL styles + animations
    ├── context/
    │   └── AppContext.jsx             # Auth, navigation, hide-amounts state
    ├── db/
    │   └── index.js                   # Full IndexedDB CRUD wrapper
    ├── utils/
    │   ├── format.js                  # Arabic date/currency formatters
    │   └── export.js                  # PDF print + Excel (SheetJS)
    ├── components/
    │   ├── PinGate.jsx                # PIN entry screen
    │   ├── Layout.jsx                 # Shell with sidebar + screen router
    │   ├── Sidebar.jsx                # RTL navigation sidebar
    │   ├── Modal.jsx                  # Reusable overlay modal
    │   ├── ConfirmDialog.jsx          # Delete/action confirmation
    │   ├── Calculator.jsx             # Numpad + Arabic voice input
    │   ├── StatCard.jsx               # Animated metric card
    │   └── LedgerView.jsx             # Filtered transaction table
    └── screens/
        ├── Dashboard.jsx              # Customer list + stats
        ├── CustomerDetail.jsx         # Full customer ledger
        ├── Expenses.jsx               # Expense tracker
        ├── Inventory.jsx              # Material stock management
        ├── Workers.jsx                # Worker list
        ├── WorkerDetail.jsx           # Full worker ledger
        └── Settings.jsx               # PIN, business info, data management
```

---

## Data Storage

All data is stored in IndexedDB under the database `factoryms_v1`. Seven object stores:

| Store | Purpose |
|-------|---------|
| `customers` | Customer profiles |
| `transactions` | Customer invoices and payments |
| `expenses` | Factory expenses |
| `materials` | Inventory material definitions |
| `materialMovements` | Stock in/out history |
| `workers` | Worker profiles |
| `workerTransactions` | Salary, bonus, advance, deduction records |

Business settings (PIN, business name, currency) are stored in `localStorage`.

---

*Developed by [@TENARX0](https://github.com/TENARX0)*
