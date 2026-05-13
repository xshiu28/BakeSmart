# BakeSmart — Bakery Sales & Inventory Management System

A professional full-stack bakery management system built with **React**, **Vite**, **Express.js**, and **Supabase**.

---

## Tech Stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React 18, React Router, Vite, Axios |
| Backend  | Node.js, Express.js                 |
| Database | Supabase (PostgreSQL)               |
| Icons    | Lucide React                        |

---

## Project Structure

```
BakeSmart/
├── frontend/                   # React + Vite frontend
│   ├── public/
│   └── src/
│       ├── api/
│       │   └── supabaseClient.js   # Supabase connection
│       ├── components/
│       │   ├── Navbar.jsx          # Top navigation bar
│       │   └── Sidebar.jsx         # Side navigation
│       ├── pages/
│       │   ├── Dashboard.jsx       # Sales stats & alerts
│       │   ├── Products.jsx        # Baked goods CRUD
│       │   ├── Sales.jsx           # Process transactions
│       │   ├── Inventory.jsx       # Ingredient tracking
│       │   └── Suppliers.jsx       # Purchase orders
│       ├── App.jsx                 # Routes entry point
│       ├── main.jsx
│       └── index.css
├── backend/                    # Express.js backend
│   ├── routes/
│   │   ├── products.js             # Product API routes
│   │   ├── sales.js                # Sales API routes
│   │   ├── inventory.js            # Inventory API routes
│   │   ├── suppliers.js            # Supplier API routes
│   │   └── dashboard.js            # Dashboard summary route
│   ├── supabaseClient.js           # Supabase service client
│   ├── server.js                   # Entry point
│   └── package.json
└── .gitignore
```

---

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- [Supabase](https://supabase.com/) account and project
- [Git](https://git-scm.com/)

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/xshiu28/BakeSmart.git
cd BakeSmart
```

### 2. Set up the database

- Go to your **Supabase project → SQL Editor**
- Run the contents of `frontend/supabase_setup.sql`
- This creates all 4 tables with sample seed data

### 3. Set up the Frontend

```bash
cd frontend
npm install
```

Create a `.env` file inside `frontend/`:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Run the frontend:

```bash
npm run dev
```

Frontend runs on: `http://localhost:5173`

### 4. Set up the Backend

```bash
cd ../backend
npm install
```

Create a `.env` file inside `backend/`:

```env
PORT=5000
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_KEY=your_supabase_service_role_key
```

Run the backend:

```bash
npm run dev
```

Backend runs on: `http://localhost:5000`

---

## API Endpoints

| Method | Endpoint                              | Description                          |
|--------|---------------------------------------|--------------------------------------|
| GET    | `/api/dashboard`                      | Stats, recent sales, low stock       |
| GET    | `/api/products`                       | List all products                    |
| POST   | `/api/products`                       | Create a product                     |
| PUT    | `/api/products/:id`                   | Update a product                     |
| DELETE | `/api/products/:id`                   | Delete a product                     |
| GET    | `/api/sales`                          | List all sales                       |
| POST   | `/api/sales`                          | Process a sale (auto-deducts stock)  |
| GET    | `/api/sales/summary/today`            | Today's revenue and order count      |
| GET    | `/api/inventory`                      | List all ingredients                 |
| GET    | `/api/inventory/alerts/low-stock`     | Low stock ingredients only           |
| POST   | `/api/inventory`                      | Add an ingredient                    |
| PUT    | `/api/inventory/:id`                  | Update an ingredient                 |
| GET    | `/api/suppliers`                      | List all purchase orders             |
| POST   | `/api/suppliers`                      | Create a purchase order              |
| PATCH  | `/api/suppliers/:id/confirm-delivery` | Confirm delivery + update inventory  |

---

## Features

- **Dashboard** — Daily revenue, transaction count, product count, and low-stock alerts at a glance
- **Products** — Full CRUD for baked goods with stock status badges
- **Sales** — Process cash and digital payments (GCash, Maya, Card); auto-deducts stock on sale
- **Inventory** — Track raw ingredients with reorder-level alerts
- **Suppliers** — Manage purchase orders; confirm deliveries to automatically update inventory

---

## Use Case Diagram

The system covers the following actors and their interactions:

| Actor             | Actions                                                   |
|-------------------|-----------------------------------------------------------|
| Staff / Cashier   | Select products, process payments, print receipts         |
| Baker             | View available baked items                                |
| Supplier          | Receive purchase orders, confirm ingredient deliveries    |
| Bakeshop Owner    | Monitor daily sales, track inventory, receive low-stock alerts |

---

## Environment Variables

| Variable                 | Location   | Description                        |
|--------------------------|------------|------------------------------------|
| `VITE_SUPABASE_URL`      | frontend   | Your Supabase project URL          |
| `VITE_SUPABASE_ANON_KEY` | frontend   | Supabase anon/public key           |
| `SUPABASE_URL`           | backend    | Your Supabase project URL          |
| `SUPABASE_SERVICE_KEY`   | backend    | Supabase service role key (secret) |
| `PORT`                   | backend    | Backend port (default: 5000)       |

> ⚠️ Never commit your `.env` files. They are listed in `.gitignore`.