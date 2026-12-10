# WrenchFlow Web

A modern Arabic (RTL) web dashboard for running a car workshop or service center. Built with **React + Vite** and connected to the **WrenchFlow ASP.NET Core Web API**.

Follow a car from the front desk to the exit gate: job order, faults, customer approval, technician assignment, spare parts, invoice, payments, and release.

> Screenshots: add them here (for example `docs/dashboard.png` and `docs/job-order.png`).

---

## 🔗 Related Repositories

WrenchFlow is organized into two separate repositories: a React frontend and an ASP.NET Core backend.

| Component | Technology | Repository |
|---|---|---|
| **Frontend** | React, JavaScript, Vite | [WrenchFlow-Frontend](https://github.com/Mustafa-Swilem/WrenchFlow-Frontend) |
| **Backend** | ASP.NET Core Web API, C#, SQL Server | [WrenchFlow](https://github.com/Mustafa-Swilem/WrenchFlow) |

Both repositories are part of the same **WrenchFlow – Car Maintenance Management System** project.

---

## Features

- **Secure login** with JWT. The role is read from the token.
- **Three roles** (Admin, Receptionist, Technician). Each role sees only its own menu and actions.
- **Dashboard** with live counts of open, in-progress, completed, and cancelled job orders.
- **Job orders**: open a new order, filter by status, and move it through its life cycle (Open, InProgress, Completed, Cancelled).
- **Faults**: add faults, record the customer's approval or rejection, and cancel faults.
- **Assignments**: assign approved faults to technicians. Technicians see only their own tasks and mark them done.
- **Spare parts**: dispense parts on a running fault. Stock is deducted by the API and the price is fixed at dispense time.
- **Billing**: issue an invoice, see line items and totals, record payments (cash, card, transfer), and track paid and remaining amounts.
- **Vehicle release**: hand the car over. Unpaid balance needs an admin approval with a written reason.
- **Activity log** (Admin only): who did what and when.
- **Management screens**: customers, vehicles, spare parts, specializations, and users (config-driven).
- **Smart dropdowns** for vehicles, specializations, technicians, and parts. If a list cannot load, the field falls back to a plain ID input.
- **Responsive** layout, dark theme, Cairo font, full RTL support.

## Roles and access

| Area | Admin | Receptionist | Technician |
|---|---|---|---|
| Dashboard | yes | yes | yes |
| Job orders, faults, customer approval | yes | yes | no |
| Assign technicians, dispense parts | yes | yes | no |
| My tasks (view and complete) | no | no | yes |
| Invoices and payments | yes | yes | no |
| Release a paid vehicle | yes | yes | no |
| Release a vehicle with unpaid balance | yes | no | no |
| Customers, vehicles, spare parts | yes | yes | no |
| Specializations, users, activity log | yes | no | no |

The menu hides what a role cannot use, but **the real checks are done by the API** (`403` for a wrong role).

## Tech stack

- React 18, React Router 6
- Vite 5 (dev server with an API proxy)
- Plain CSS (no UI framework)
- Fetch API with a small wrapper (`src/api.js`)

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) (LTS)
- The **WrenchFlow API** running locally (ASP.NET Core)

### Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Point the app to your API

Open `vite.config.js` and set the API address to match your ASP.NET Core API's HTTPS port:

```js
const API = 'https://localhost:7218';
```

The dev server forwards every `/api/...` request to this address, so no CORS setup is needed in development.

### Build for production

```bash
npm run build
```

The output is in `dist/`. In production, serve it behind the same domain as the API (or enable CORS on the API) and replace the dev proxy with a real API address.

## Configuration

| What | Where |
|---|---|
| API address (dev) | `vite.config.js` |
| Login endpoint and token field | `src/auth.jsx` (default: `POST /api/auth/login` returning `token`) |
| Management screens (routes, columns, form fields) | `src/config.js` |
| Colors and layout | `src/styles.css` |

If a management screen shows empty columns, open its "raw data" section at the bottom of the page, compare the field names with your API response, and update `src/config.js`.

## Project structure

```text
wrenchflow-web/
├── index.html
├── vite.config.js
├── package.json
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── Layout.jsx
    ├── api.js
    ├── auth.jsx
    ├── hooks.js
    ├── ui.jsx
    ├── config.js
    ├── styles.css
    ├── components/
    │   ├── BillingPanel.jsx
    │   ├── FaultExtras.jsx
    │   ├── Crud.jsx
    │   └── Picker.jsx
    └── pages/
        ├── Login.jsx
        ├── Dashboard.jsx
        ├── JobOrders.jsx
        ├── JobOrderDetail.jsx
        ├── MyTasks.jsx
        ├── Invoices.jsx
        ├── ActivityLogs.jsx
        └── Screen.jsx
```

## How it works

1. The user logs in. The API returns a JWT, which is stored in `localStorage`.
2. `api.js` adds `Authorization: Bearer <token>` to every request.
3. `auth.jsx` decodes the token to get the role, and `Layout.jsx` shows only the allowed menu items.
4. Pages load data with small hooks (`useLoad`, `useMaybe`) and show API errors in a red message box.
5. Business rules (status transitions, stock, payments, release) live in the API. The UI only sends requests and shows the result.

## Workflow of a job order

```text
Open  ->  InProgress  ->  Completed
  \            \
   +-> Cancelled +-> Cancelled
```

1. Reception opens a job order for a vehicle.
2. Faults are added and the customer approves or rejects each one.
3. The order is started and approved faults are assigned to technicians with the right specialization.
4. Technicians finish their tasks, and the fault closes automatically when all tasks are done.
5. Spare parts are dispensed while the fault is in progress.
6. The order is completed and an invoice is issued.
7. Payments are recorded until the invoice is fully paid.
8. The vehicle is released (admin approval needed if a balance remains).

## Roadmap

- Pagination for large lists
- Printable invoice
- Arabic and English language switch
- Charts on the dashboard
- Unit and end-to-end tests

## Backend

This repository contains the frontend only. The backend is maintained separately:

- **Backend Repository:** [WrenchFlow – ASP.NET Core Web API](https://github.com/Mustafa-Swilem/WrenchFlow)
- **Frontend Repository:** [WrenchFlow-Frontend – React Web Application](https://github.com/Mustafa-Swilem/WrenchFlow-Frontend)

## Author

**Mustafa Swilem**
