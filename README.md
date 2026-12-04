# Personal Finance & Budget Manager

A web app that helps you keep track of your money. You record what you earn and what you spend, set a monthly spending limit for your expenses, and see how your month is going.

## Features

- **Auth**: create an account, log in and log out. Each user sees only their own data.
- **Dashboard**: pick any month to see your total income, total expenses and what's left, a chart of where your money went, and how each budget is doing.
- **Transactions**: add, edit and delete your income and expenses. Filter them by type, category or month, and go through your expenditure history. From Telegram you can write `50 for food` or `50 for food at university`: the amount is deducted from the net balance, the category is Food, and the rest is saved as the description. Type `bal` to see the available balance, or `commands` to list these.
- **Budgets**: set a monthly limit for any expense category and save yourself from going over the limit.
- **Reminders**: set a future due date for a bill or expense, see what is overdue or coming up, and mark it paid. Marking it paid records the amount as an expense, so the net balance comes down. A monthly bill can add the next reminder for you. At the time you set on that date, a Telegram message is sent to your chat. Replying `Paid` in that chat marks the bill paid here.

## Tech stack

| Layer    | Technology                                  |
| -------- | ------------------------------------------- |
| Frontend | React                                       |
| Backend  | Node.js, Express                            |
| Database | MongoDB                                     |
| Auth     | JWT, bcrypt password hashing                |

## Folder structure

```
.
├── server/
│   ├── scripts/seed.js     # fills the database with sample data.
│   └── src/
│       ├── config/         # loads settings, connects to the database
│       ├── constants/      # fixed values for the app
│       ├── models/         # ODM
│       ├── validators/     # checks incoming requests (valid/invalid)...zod
│       ├── services/       # business rules and database queries
│       ├── controllers/    # Process requests and sends the response
│       ├── routes/         # connects URLs to its corresponding code
│       ├── middlewares/    # login checks, validations,logging, errors
│       ├── utils/          # common helpers funs
│       ├── app.js          
│       └── server.js      
└── client/
    └── src/
        ├── api/            # talks to the server
        ├── components/     # reusable UI pieces
        ├── features/       # specific pieces built for pages (forms, buttons etc)
        ├── context/        # shares the logged-in user info with the app
        ├── hooks/          # reusable logic for loading data, forms and messages
        ├── pages/          # UI
        ├── layouts/        # page frames that decide who can access which page
        ├── utils/          # helpers for formatting, dates etc
        └── index.css       # styles
```

## Getting started

```bash
# 1. install both apps
pnpm install

# 2. configure the server
cp server/.env.example server/.env     

# 3. (optional) load demo data
pnpm run seed

# 4. run both client and server from project root
pnpm dev
```

**Demo account** (after seeding): `demo@example.com` / `Demo@1234`
