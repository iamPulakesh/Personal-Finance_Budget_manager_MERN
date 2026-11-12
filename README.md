# Personal Finance & Budget Manager

MERN application for tracking income and expenses, setting monthly budgets per
category and seeing the state of your finances on a dashboard.

## Features

- **Auth** – register, log in, log out. Protected routes on the client and the server (JWT).
- **Transactions** – create, list, edit and delete income/expense entries (type, amount, category,
  description, date). The list can be filtered by type, category and month and is paginated.
- **Categories** – a fixed set defined once on the server (`server/src/constants/categories.js`).
- **Budgets** – set a monthly limit per expense category (create-or-update) or delete it. Each budget shows
  spent vs. limit with a progress bar that turns amber at 80 % and red at 100 %.
- **Dashboard** – for a chosen month: total income, total expense, net balance, an
  expense-by-category pie chart and the budget progress list. All numbers are aggregated by
  MongoDB on the server.

## Tech stack

| Layer      | Technology                                                           |
| ---------- | -------------------------------------------------------------------- |
| Frontend   | React 19 (Vite), React Router, Axios, Recharts, CSS                  |
| Backend    | Node.js, Express                                                     |
| Database   | MongoDB                                                              |
| Auth       | JWT , bcrypt password hashing                                        |
| Validation | Zod (server request validation)                                      |

## Architecture

```mermaid
flowchart LR
  subgraph Client [client - React]
    Pages --> Hooks --> Api[api modules + axios]
  end
  Api -- "HTTP /api/v1 + JWT" --> Routes
  subgraph Server [server - Express]
    Routes --> MW[validate / auth middleware]
    MW --> Controllers --> Services --> Models
  end
  Models --> DB[(MongoDB)]
  Services -. "aggregations" .-> DB
```

Request flow on the server: **route** (URL + middleware) → **validate** (Zod) → **controller**
(thin: read request, call service, send response) → **service** (business rules, no HTTP) →
**model** (Mongoose schema). Errors are thrown as `ApiError` and turned into a JSON response in one
place (`middlewares/errorHandler.js`).

## Folder structure

```
.
├── README.md
├── server/
│   ├── scripts/seed.js           # sample data
│   ├── tests/                   
│   └── src/
│       ├── config/               # env validation, db connection
│       ├── constants/            # categories, types, limits, status codes
│       ├── models/             
│       ├── validators/          
│       ├── services/             # business logic
│       ├── controllers/         
│       ├── routes/            
│       ├── middlewares/          
│       ├── utils/                # ApiError, apiResponse, jwt, money, dates
│       ├── app.js               
│       └── server.js            
└── client/
    └── src/
        ├── api/                  # axios 
        ├── components/           # generic UI
        ├── features/             
        ├── context/             
        ├── hooks/                
        ├── pages/                # Login, Register, Dashboard, Transactions, Budgets
        ├── layouts/              
        ├── utils/                
        └── index.css             
```

## Getting started

Requirements: Node.js 20+ , [pnpm](https://pnpm.io), and a MongoDB database
([Atlas](https://www.mongodb.com/atlas) cluster).

```bash
# 1. install both apps
pnpm install

# 2. configure the server
cp server/.env.example server/.env     

# 3. (optional) load demo data
pnpm run seed

# 4. run API (http://localhost:5000) and client (http://localhost:5173)
pnpm run dev
```

**Demo account** (after seeding): `demo@example.com` / `Demo@1234`
